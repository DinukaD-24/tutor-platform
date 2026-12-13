import { prisma } from "@/lib/prisma";
import TutorsClient from "@/components/tutor/TutorsClient";
import { maskContactInfo } from "@/lib/maskContactInfo";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 12;

function serializeTutor(tutor) {
  return {
    id: tutor.id,
    slug: tutor.slug,
    name: tutor.name,
    subject: tutor.subject,
    tutorType: tutor.tutorType,
    image: tutor.image,
    rating: tutor.rating,
    reviewsCount: tutor.reviewsCount,
    experience: tutor.experience,
    lessonsCount: tutor.lessonsCount,
    studentsCount: tutor.studentsCount,
    university: tutor.university,
    languages: tutor.languages,
    syllabuses: tutor.syllabuses,
    grades: tutor.grades,
    price: tutor.price,
    onlineAvailable: tutor.onlineAvailable,
    physicalAvailable: tutor.physicalAvailable,
    location: tutor.location,
    qualifications: tutor.qualifications,
    specializations: tutor.specializations,
    teachingStyle: maskContactInfo(tutor.teachingStyle),
    bio: maskContactInfo(tutor.bio),
  };
}

export const metadata = {
  title: "Find a Tutor | TutorHub Sri Lanka",
  description:
    "Search and filter verified tutors by syllabus, grade, subject, medium, and class format across Local (Grade 1–A/L), Cambridge (CAIE), Edexcel / Pearson, and Other programs.",
};

export default async function TutorPage() {
  // Fetch only the first page for the initial SSG render
  const [tutors, total] = await Promise.all([
    prisma.tutor.findMany({
      take: PAGE_SIZE,
      orderBy: [{ rating: "desc" }, { reviewsCount: "desc" }],
    }),
    prisma.tutor.count(),
  ]);

  return (
    <TutorsClient
      initialTutors={tutors.map(serializeTutor)}
      initialTotal={total}
      pageSize={PAGE_SIZE}
    />
  );
}

