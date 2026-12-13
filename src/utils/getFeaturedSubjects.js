import { getAllSyllabuses } from "@/utils/getData";

export async function getFeaturedSubjects(limit = 8) {
  try {
    const syllabuses = await getAllSyllabuses();

    // Build per-syllabus subject lists, prioritizing subjects with topics first
    const perSyllabus = syllabuses.map((syllabus) => {
      const list = syllabus.grades.flatMap((grade) =>
        grade.subjects.map((subject) => ({
          ...subject,
          syllabus: syllabus.name,
          syllabusSlug: syllabus.slug,
          gradeSlug: grade.slug,
        }))
      );
      list.sort((a, b) => (b.topics?.length || 0) - (a.topics?.length || 0));
      return list;
    });

    // Round-robin across all 4 syllabuses so Featured Subjects is balanced
    const seen = new Set();
    const uniqueSubjects = [];
    let idx = 0;

    while (uniqueSubjects.length < limit) {
      let addedInPass = false;
      for (const list of perSyllabus) {
        if (idx < list.length) {
          const subject = list[idx];
          const normalizedName = subject.name.trim().toLowerCase();
          if (!seen.has(normalizedName)) {
            seen.add(normalizedName);
            uniqueSubjects.push(subject);
            addedInPass = true;
            if (uniqueSubjects.length >= limit) break;
          }
        }
      }
      if (!addedInPass && idx > 50) break;
      idx++;
    }

    return uniqueSubjects;
  } catch (error) {
    console.error("Error fetching featured subjects:", error);
    return [];
  }
}
