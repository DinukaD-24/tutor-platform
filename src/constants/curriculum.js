/**
 * Single source of truth for TutorHub's 4 canonical Syllabuses and Grades/Levels.
 */

export const CANONICAL_SYLLABUSES = [
  "Local",
  "Cambridge (CAIE)",
  "Edexcel / Pearson",
  "Other",
];

export const SYLLABUS_GRADES_MAP = {
  Local: [
    "Primary (Grade 1-5)",
    "Junior Secondary (Grade 6-9)",
    "Local O/L (Grade 10-11)",
    "Local A/L (Grade 12-13)",
  ],
  "Cambridge (CAIE)": [
    "Cambridge Primary & Lower Secondary",
    "Cambridge IGCSE",
    "Cambridge AS & A-Level",
  ],
  "Edexcel / Pearson": [
    "Edexcel Primary & Lower Secondary",
    "Edexcel IGCSE (O/L)",
    "Edexcel International A-Level (IAL)",
  ],
  Other: [
    "Languages",
    "IT & Tech",
    "Arts & Music",
    "University & Other",
  ],
};

// Flat list of canonical grades
export const CANONICAL_GRADES = Object.values(SYLLABUS_GRADES_MAP).flat();

/**
 * Returns the list of valid grades for a set of selected syllabuses.
 */
export function getGradesForSyllabuses(selectedSyllabuses = []) {
  const result = [];
  for (const s of selectedSyllabuses) {
    const list = SYLLABUS_GRADES_MAP[s] || [];
    for (const g of list) {
      if (!result.includes(g)) result.push(g);
    }
  }
  return result;
}

/**
 * Maps any raw syllabus + grade strings (legacy or freeform) into canonical
 * { syllabuses: string[], grades: string[] } without losing level information.
 */
export function normalizeTutorCurriculum(rawSyllabuses = [], rawGrades = []) {
  const syllabuses = new Set();
  const grades = new Set();

  for (const raw of rawSyllabuses) {
    const s = (raw || "").trim();
    if (!s) continue;
    const lower = s.toLowerCase();

    if (lower === "local" || lower === "local syllabus") {
      syllabuses.add("Local");
    } else if (lower === "local a/l" || lower.includes("local a/l") || lower === "gce a/l") {
      syllabuses.add("Local");
      grades.add("Local A/L (Grade 12-13)");
    } else if (lower === "local o/l" || lower.includes("local o/l") || lower === "gce o/l") {
      syllabuses.add("Local");
      grades.add("Local O/L (Grade 10-11)");
    } else if (lower.includes("junior secondary") || lower.includes("6-9") || lower.includes("6 - 9") || lower.includes("6-10")) {
      syllabuses.add("Local");
      grades.add("Junior Secondary (Grade 6-9)");
    } else if (lower.includes("primary") || lower.includes("early years") || /^grade\s*[1-5]$/.test(lower) || lower.includes("kindergar")) {
      syllabuses.add("Local");
      grades.add("Primary (Grade 1-5)");
    } else if (lower.includes("cambridge") || lower.includes("caie")) {
      syllabuses.add("Cambridge (CAIE)");
    } else if (lower.includes("edexcel") || lower.includes("pearson")) {
      syllabuses.add("Edexcel / Pearson");
    } else if (
      lower.includes("english") ||
      lower.includes("elocution") ||
      lower.includes("speech") ||
      lower.includes("gramm") ||
      lower.includes("national language") ||
      lower === "sinhala" ||
      lower.includes("foreign language") ||
      lower.includes("jlpt") ||
      lower.includes("japanese") ||
      lower === "nat" ||
      lower === "jft" ||
      lower === "languages"
    ) {
      syllabuses.add("Other");
      grades.add("Languages");
    } else if (lower.includes("it, software") || lower === "it" || lower.includes("it & tech") || lower.includes("software") || lower.includes("extra-curricular")) {
      syllabuses.add("Other");
      grades.add("IT & Tech");
    } else if (lower.includes("arts") || lower.includes("music")) {
      syllabuses.add("Other");
      grades.add("Arts & Music");
    } else if (lower.includes("university") || lower.includes("research") || lower === "ib" || lower === "atar" || lower === "wace" || lower.includes("international")) {
      syllabuses.add("Other");
      grades.add("University & Other");
    } else if (lower === "history" || lower === "buddhism") {
      syllabuses.add("Local");
    } else {
      syllabuses.add("Other");
    }
  }

  for (const raw of rawGrades) {
    const g = (raw || "").trim();
    if (!g) continue;
    const lower = g.toLowerCase();

    if (CANONICAL_GRADES.includes(g)) {
      grades.add(g);
    } else if (lower === "grade 1 - 5" || lower === "grade 1-5" || lower === "grade 5" || lower.includes("kindergar") || lower.includes("primary")) {
      grades.add("Primary (Grade 1-5)");
    } else if (lower === "grade 6 - 9" || lower === "grade 6-9" || lower.includes("junior")) {
      grades.add("Junior Secondary (Grade 6-9)");
    } else if (lower === "local o/l (grade 10-11)" || lower === "o/l" || lower === "grade 10" || lower === "grade 11") {
      grades.add("Local O/L (Grade 10-11)");
    } else if (lower === "local a/l (grade 12-13)" || lower === "a/l" || lower === "grade 12" || lower === "grade 13") {
      grades.add("Local A/L (Grade 12-13)");
    } else if (lower === "o/l and a/l") {
      grades.add("Local O/L (Grade 10-11)");
      grades.add("Local A/L (Grade 12-13)");
    } else if (lower === "grade 1 to 11") {
      grades.add("Primary (Grade 1-5)");
      grades.add("Junior Secondary (Grade 6-9)");
      grades.add("Local O/L (Grade 10-11)");
    } else if (lower === "grade 3 to gce al") {
      grades.add("Primary (Grade 1-5)");
      grades.add("Junior Secondary (Grade 6-9)");
      grades.add("Local O/L (Grade 10-11)");
      grades.add("Local A/L (Grade 12-13)");
    } else if (lower.includes("as / a2") || lower === "as level" || lower === "a2 level" || lower === "a level") {
      if (syllabuses.has("Cambridge (CAIE)")) grades.add("Cambridge AS & A-Level");
      if (syllabuses.has("Edexcel / Pearson")) grades.add("Edexcel International A-Level (IAL)");
      if (!syllabuses.has("Cambridge (CAIE)") && !syllabuses.has("Edexcel / Pearson")) {
        grades.add("Cambridge AS & A-Level");
      }
    } else if (lower.includes("igcse")) {
      if (syllabuses.has("Cambridge (CAIE)")) grades.add("Cambridge IGCSE");
      if (syllabuses.has("Edexcel / Pearson")) grades.add("Edexcel IGCSE (O/L)");
      if (!syllabuses.has("Cambridge (CAIE)") && !syllabuses.has("Edexcel / Pearson")) {
        grades.add("Cambridge IGCSE");
      }
    } else if (
      lower.includes("english language") ||
      lower.includes("national language") ||
      lower.includes("foreign language") ||
      lower === "n4" ||
      lower === "n5"
    ) {
      grades.add("Languages");
    } else if (lower.includes("it, software") || lower.includes("it & tech")) {
      grades.add("IT & Tech");
    } else if (lower.includes("arts") || lower.includes("music")) {
      grades.add("Arts & Music");
    } else if (lower.includes("university") || lower.includes("other") || lower.includes("all ages")) {
      grades.add("University & Other");
    } else {
      grades.add("University & Other");
    }
  }

  return {
    syllabuses: Array.from(syllabuses),
    grades: Array.from(grades),
  };
}
