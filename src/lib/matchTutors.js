/**
 * Smart tutor matching for newly posted TuitionRequests.
 * Takes pre-filtered candidate tutors (already matched on syllabus + mode)
 * and ranks the best matches by subject, grade/level, location/district, and medium.
 */

const NOISE_WORDS = new Set([
  "english",
  "sinhala",
  "tamil",
  "medium",
  "grade",
  "class",
  "classes",
  "tuition",
  "tutor",
  "tutors",
  "coaching",
  "individual",
  "group",
  "online",
  "physical",
  "for",
  "and",
  "the",
  "in",
  "of",
  "level",
  "o/l",
  "a/l",
  "ol",
  "al",
  "local",
  "cambridge",
  "edexcel",
  "pearson",
  "igcse",
  "ial",
  "district",
  "area",
  "around",
  "near",
  "sri",
  "lanka",
  "province",
  "western",
  "central",
  "southern",
  "northern",
  "eastern",
  "north",
  "south",
  "east",
  "west",
  "sabaragamuwa",
  "uva",
  "wayamba",
]);

const SUBJECT_ALIAS_GROUPS = [
  ["math", "maths", "mathematics", "combined maths", "combined mathematics", "further maths", "pure maths"],
  ["ict", "it", "information technology", "computer", "computer science", "computing", "programming", "coding"],
  ["bio", "biology"],
  ["chem", "chemistry"],
  ["phys", "physics"],
  ["sci", "science", "combined science"],
  ["econ", "economics"],
  ["acc", "accounting", "accounts"],
  ["bs", "business", "business studies", "commerce"],
  ["eng", "english", "spoken english", "ielts", "elocution"],
  ["sinhala", "sinhalese"],
  ["tamil"],
  ["hist", "history"],
  ["geo", "geography"],
  ["japanese", "jlpt", "nat", "jft"],
  ["french"],
  ["german"],
  ["cad", "autocad", "solidworks", "engineering"],
  ["art", "arts", "drawing", "painting"],
  ["music", "piano", "guitar", "violin", "vocal", "singing"],
];

function expandSubjectTerms(rawSubject) {
  let cleaned = (rawSubject || "").toLowerCase().trim();
  if (!cleaned) return [];

  // Strip explicit "<lang> medium" phrases first so "English Medium Mathematics" never matches English teachers
  cleaned = cleaned
    .replace(/\b(english|sinhala|tamil)\s+medium\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) return [];

  const tokens = cleaned
    .split(/[^a-z0-9+]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !NOISE_WORDS.has(t));

  // If stripping noise words left nothing (e.g. subject literally was "English" or "Sinhala")
  const baseTerms = tokens.length > 0 ? tokens : cleaned.split(/[^a-z0-9+]+/).filter((t) => t.length >= 2);
  const expanded = new Set(baseTerms);

  // Match aliases against cleaned phrase or exact base terms
  for (const group of SUBJECT_ALIAS_GROUPS) {
    const hits =
      group.some((alias) => alias.includes(" ") && cleaned.includes(alias)) ||
      baseTerms.some((t) => group.includes(t));
    if (hits) {
      group.forEach((alias) => expanded.add(alias));
    }
  }

  return Array.from(expanded);
}

function textMatchesAnyTerm(text, terms) {
  const lower = (text || "").toLowerCase();
  if (!lower || terms.length === 0) return false;
  return terms.some((term) => {
    if (term.length <= 2) {
      // Short terms like "it", "bs" require word boundaries to avoid false positives
      const regex = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
      return regex.test(lower);
    }
    return lower.includes(term);
  });
}

function inferCanonicalGrade(gradeOrAge = "") {
  const lower = gradeOrAge.toLowerCase().trim();
  if (!lower) return null;

  if (lower.includes("primary") || /\bgrade\s*[1-5]\b/.test(lower)) return "Primary (Grade 1-5)";
  if (lower.includes("junior") || /\bgrade\s*[6-9]\b/.test(lower)) return "Junior Secondary (Grade 6-9)";
  if (lower.includes("o/l") || /\bgrade\s*(10|11)\b/.test(lower)) return "Local O/L (Grade 10-11)";
  if (lower.includes("a/l") || /\bgrade\s*(12|13)\b/.test(lower)) return "Local A/L (Grade 12-13)";
  if (lower.includes("igcse")) return "IGCSE";
  if (lower.includes("ial") || lower.includes("as & a-level") || lower.includes("a-level")) return "A-Level";
  return gradeOrAge;
}

function detectMedium(request) {
  const explicit = (request.medium || "").trim();
  if (explicit && explicit.toLowerCase() !== "any") {
    return explicit.toLowerCase();
  }
  const combined = `${request.subject || ""} ${request.message || ""}`.toLowerCase();
  if (combined.includes("english medium") || combined.includes("in english")) return "english";
  if (combined.includes("sinhala medium") || combined.includes("in sinhala")) return "sinhala";
  if (combined.includes("tamil medium") || combined.includes("in tamil")) return "tamil";
  return null;
}

function extractLocationTokens(location = "") {
  return (location || "")
    .toLowerCase()
    .split(/[^a-z]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 3 && !NOISE_WORDS.has(t));
}

/**
 * Scores and selects top matching tutors for a tuition request.
 * @param {object} request - TuitionRequest fields
 * @param {Array} candidates - Tutors already pre-filtered by syllabus & mode
 * @param {number} maxResults - Cap on emails to send (default 15)
 */
export function findMatchingTutors(request, candidates = [], maxResults = 15) {
  const subjectTerms = expandSubjectTerms(request.subject);
  const targetGrade = inferCanonicalGrade(request.gradeOrAge);
  const targetMedium = detectMedium(request);
  const locationTokens = extractLocationTokens(request.location);
  const isPhysicalOnly =
    (request.mode || "").toLowerCase().includes("physical") &&
    !(request.mode || "").toLowerCase().includes("online");

  const scored = [];

  for (const tutor of candidates) {
    if (!tutor.email) continue;

    // Step 2: Subject hard gate
    const primaryMatch = textMatchesAnyTerm(tutor.subject, subjectTerms);
    const specMatch = (tutor.specializations || []).some((sp) =>
      textMatchesAnyTerm(sp, subjectTerms)
    );
    if (!primaryMatch && !specMatch) continue;

    // Step 3: Medium hard gate when a specific medium (English / Sinhala / Tamil) is requested
    const langMatch =
      !targetMedium ||
      (Array.isArray(tutor.languages) &&
        tutor.languages.some((l) => l.toLowerCase().includes(targetMedium)));
    if (targetMedium && !langMatch) continue;

    let score = 0;

    // +10 Primary subject bonus
    if (primaryMatch) score += 10;

    // +40 Grade / Level match
    const tutorGrades = tutor.grades || [];
    let gradeMatched = false;
    if (targetGrade) {
      const exactGrade = tutorGrades.some(
        (g) => g.toLowerCase() === (request.gradeOrAge || "").toLowerCase()
      );
      const inferredGrade = tutorGrades.some((g) =>
        g.toLowerCase().includes(targetGrade.toLowerCase())
      );
      gradeMatched = exactGrade || inferredGrade;
      if (gradeMatched) score += 40;
    }

    // +30 Location / District match
    let locationMatched = false;
    if (locationTokens.length > 0 && tutor.location) {
      const tutorLoc = tutor.location.toLowerCase();
      locationMatched = locationTokens.some((tok) => tutorLoc.includes(tok));
      if (locationMatched) score += 30;
    }

    // In "Online & Physical" mode, a Physical-only tutor (cannot teach online)
    // should only match if they are in the requested district/town.
    const tutorIsPhysicalOnly = Boolean(tutor.physicalAvailable) && !tutor.onlineAvailable;
    if (!isPhysicalOnly && tutorIsPhysicalOnly && locationTokens.length > 0 && !locationMatched) {
      continue;
    }

    // +20 Medium bonus when confirmed
    if (targetMedium && langMatch) score += 20;

    scored.push({ tutor, score, locationMatched, gradeMatched });
  }

  let finalPool = scored;

  // Prefer grade-matched tutors strictly when at least 1 tutor matches the requested grade
  if (targetGrade) {
    const gradeMatches = finalPool.filter((item) => item.gradeMatched);
    if (gradeMatches.length > 0) {
      finalPool = gradeMatches;
    }
  }

  // For Physical Only requests with a location, if at least 1 tutor matches the district/town,
  // prioritize only location-matched tutors so distant tutors don't get irrelevant emails.
  if (isPhysicalOnly && locationTokens.length > 0) {
    const localMatches = finalPool.filter((item) => item.locationMatched);
    if (localMatches.length > 0) {
      finalPool = localMatches;
    }
  }

  finalPool.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return (b.tutor.rating || 0) - (a.tutor.rating || 0);
  });

  return finalPool.slice(0, maxResults).map((item) => item.tutor);
}
