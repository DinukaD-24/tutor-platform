import { prisma } from "@/lib/prisma";
import { cache } from "react";

const topicInclude = {
  subject: { include: { grade: { include: { syllabus: true } } } },
  relatedTo: true,
  videos: { include: { tutor: true } },
  materials: true,
  tutors: true,
};

function serializeTopic(topic) {
  return {
    id: topic.id,
    slug: topic.slug,
    name: topic.name,
    description: topic.description,
    order: topic.order,
    difficulty: topic.difficulty,
    estimatedHours: topic.estimatedHours,
    prerequisites: topic.prerequisites,
    learningOutcomes: topic.learningOutcomes,
    subjectSlug: topic.subject.slug,
    gradeSlug: topic.subject.grade.slug,
    syllabusSlug: topic.subject.grade.syllabus.slug,
    relatedTopics: topic.relatedTo.map((t) => t.slug),
    videos: topic.videos.map((v) => ({
      id: v.id,
      tutorSlug: v.tutor.slug,
      youtubeId: v.youtubeId,
      title: v.title,
    })),
    materials: topic.materials.map((m) => ({ title: m.title, url: m.url })),
    tutors: topic.tutors.map((t) => t.slug),
  };
}

function serializeTutor(t) {
  return {
    id: t.id,
    slug: t.slug,
    name: t.name,
    subject: t.subject,
    tutorType: t.tutorType,
    image: t.image,
    rating: t.rating,
    reviewsCount: t.reviewsCount,
    experience: t.experience,
    lessonsCount: t.lessonsCount,
    studentsCount: t.studentsCount,
    university: t.university,
    languages: t.languages,
    syllabuses: t.syllabuses,
    grades: t.grades || [],
    price: t.price,
    availability: { online: t.onlineAvailable, physical: t.physicalAvailable },
    email: t.email,
    phone: t.phone,
    location: t.location,
    qualifications: t.qualifications,
    specializations: t.specializations,
    teachingStyle: t.teachingStyle,
    bio: t.bio,
    reviews: (t.reviews ?? []).map((r) => ({
      id: r.id,
      student: r.student,
      rating: r.rating,
      comment: r.comment,
      date: r.date.toISOString().slice(0, 10),
    })),
    videos: (t.videos ?? []).map((v) => ({
      id: v.id,
      youtubeId: v.youtubeId,
      title: v.title,
      description: v.description,
      duration: v.duration,
      topic: v.topic ? {
        id: v.topic.id,
        name: v.topic.name,
        subject: v.topic.subject ? {
          id: v.topic.subject.id,
          name: v.topic.subject.name,
        } : null
      } : null
    })),
  };
}

const gradeInclude = {
  subjects: { include: { topics: { select: { slug: true } } } },
};

function serializeGrade(g) {
  return {
    id: g.id,
    slug: g.slug,
    name: g.name,
    order: g.order,
    subjects: g.subjects.map((sub) => ({
      id: sub.id,
      slug: sub.slug,
      name: sub.name,
      topics: sub.topics.map((t) => t.slug),
    })),
  };
}

export async function getAllCategories() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { order: "asc" },
      include: {
        syllabuses: {
          orderBy: { order: "asc" },
          include: {
            grades: {
              orderBy: { order: "asc" },
              include: gradeInclude
            }
          }
        }
      }
    });

    return categories.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      description: c.description || "",
      icon: c.icon || "GraduationCap",
      syllabuses: c.syllabuses.map((s) => ({
        id: s.id,
        slug: s.slug,
        name: s.name,
        grades: s.grades.map(serializeGrade)
      }))
    }));
  } catch (error) {
    console.error("Error fetching categories:", error);
    return [];
  }
}

export async function getAllSyllabuses() {
  try {
    const syllabuses = await prisma.syllabus.findMany({
      orderBy: { order: "asc" },
      include: {
        category: true,
        grades: { orderBy: { order: "asc" }, include: gradeInclude }
      },
    });
    return syllabuses.map((s) => ({
      id: s.id,
      slug: s.slug,
      name: s.name,
      categoryName: s.category?.name || "General",
      categorySlug: s.category?.slug || "general",
      grades: s.grades.map(serializeGrade),
    }));
  } catch (error) {
    console.error("Error fetching syllabuses:", error);
    return [];
  }
}

export async function getSyllabus(syllabusSlug) {
  const syllabus = await prisma.syllabus.findUnique({
    where: { slug: syllabusSlug },
    include: { grades: { orderBy: { order: "asc" }, include: gradeInclude } },
  });
  if (!syllabus) return null;
  return {
    id: syllabus.id,
    slug: syllabus.slug,
    name: syllabus.name,
    grades: syllabus.grades.map(serializeGrade),
  };
}

export async function getGrade(syllabusSlug, gradeSlug) {
  const syllabus = await prisma.syllabus.findUnique({ where: { slug: syllabusSlug } });
  if (!syllabus) return null;
  const grade = await prisma.grade.findUnique({
    where: { syllabusId_slug: { syllabusId: syllabus.id, slug: gradeSlug } },
    include: gradeInclude,
  });
  if (!grade) return null;
  return serializeGrade(grade);
}

export async function getSubject(syllabusSlug, gradeSlug, subjectSlug) {
  const syllabus = await prisma.syllabus.findUnique({ where: { slug: syllabusSlug } });
  if (!syllabus) return null;
  const grade = await prisma.grade.findUnique({
    where: { syllabusId_slug: { syllabusId: syllabus.id, slug: gradeSlug } },
  });
  if (!grade) return null;
  const subject = await prisma.subject.findUnique({
    where: { gradeId_slug: { gradeId: grade.id, slug: subjectSlug } },
    include: { topics: { select: { slug: true }, orderBy: { order: "asc" } } },
  });
  if (!subject) return null;
  return {
    id: subject.id,
    slug: subject.slug,
    name: subject.name,
    topics: subject.topics.map((t) => t.slug),
  };
}

export async function getTopic(syllabusSlug, gradeSlug, subjectSlug, topicSlug) {
  const topic = await prisma.topic.findUnique({
    where: { slug: topicSlug },
    include: topicInclude,
  });
  if (!topic) return null;
  if (
    topic.subject.slug !== subjectSlug ||
    topic.subject.grade.slug !== gradeSlug ||
    topic.subject.grade.syllabus.slug !== syllabusSlug
  ) {
    return null;
  }
  return serializeTopic(topic);
}

export async function getTopicsBySlugs(slugs) {
  if (!slugs?.length) return [];
  const topics = await prisma.topic.findMany({
    where: { slug: { in: slugs } },
    include: topicInclude,
  });
  const bySlug = new Map(topics.map((t) => [t.slug, serializeTopic(t)]));
  return slugs.map((s) => bySlug.get(s)).filter(Boolean);
}

export async function getAllTutors() {
  try {
    const tutors = await prisma.tutor.findMany({ include: { reviews: true } });
    return tutors.map(serializeTutor);
  } catch (error) {
    console.error("Error fetching all tutors:", error);
    return [];
  }
}

export async function getFeaturedTutors(limit = 8) {
  try {
    const tutors = await prisma.tutor.findMany({
      take: limit,
      orderBy: [
        { rating: "desc" },
        { reviewsCount: "desc" },
      ],
    });
    return tutors.map(serializeTutor);
  } catch (error) {
    console.error("Error fetching featured tutors:", error);
    return [];
  }
}

export const getTutorById = cache(async (idOrSlug) => {
  const t = await prisma.tutor.findFirst({
    where: {
      OR: [
        { id: idOrSlug },
        { slug: idOrSlug }
      ]
    },
    include: {
      reviews: true,
      videos: {
        include: {
          topic: {
            include: {
              subject: true
            }
          }
        }
      }
    }
  });
  return t ? serializeTutor(t) : null;
});

export async function getTutorsBySlugs(slugs) {
  if (!slugs?.length) return [];
  const tutors = await prisma.tutor.findMany({ where: { slug: { in: slugs } } });
  const bySlug = new Map(tutors.map((t) => [t.slug, serializeTutor(t)]));
  return slugs.map((s) => bySlug.get(s)).filter(Boolean);
}

export async function getSiteStats() {
  try {
    const [tutorsCount, subjectsCount, studentsCount, syllabusesCount, avgRatingRes] = await Promise.all([
      prisma.tutor.count(),
      prisma.subject.count(),
      prisma.student.count(),
      prisma.syllabus.count(),
      prisma.tutor.aggregate({ _avg: { rating: true } }),
    ]);

    const avgRating = avgRatingRes._avg.rating ? avgRatingRes._avg.rating.toFixed(1) : "5.0";

    return {
      tutorsCount,
      subjectsCount,
      studentsCount,
      syllabusesCount,
      avgRating,
      formatted: {
        tutors: tutorsCount > 0 ? `${tutorsCount}+` : "50+",
        subjects: subjectsCount > 0 ? `${subjectsCount}+` : "500+",
        students: studentsCount > 0 ? `${studentsCount}+` : "1,000+",
        syllabuses: syllabusesCount > 0 ? `${syllabusesCount}` : "4",
        avgRating: avgRating,
      }
    };
  } catch (error) {
    console.error("Error fetching site stats:", error);
    return {
      tutorsCount: 50,
      subjectsCount: 500,
      studentsCount: 1000,
      syllabusesCount: 4,
      avgRating: "4.9",
      formatted: {
        tutors: "50+",
        subjects: "500+",
        students: "1,000+",
        syllabuses: "4",
        avgRating: "4.9",
      }
    };
  }
}

export async function getTopReviews(limit = 6) {
  try {
    const reviews = await prisma.review.findMany({
      take: limit,
      orderBy: { rating: "desc" },
      include: {
        tutor: {
          select: {
            id: true,
            name: true,
            slug: true,
            subject: true,
          }
        }
      }
    });

    return reviews.map((r) => ({
      id: r.id,
      student: r.student,
      grade: r.tutor?.subject ? `${r.tutor.subject} Tuition` : "Student Review",
      rating: r.rating,
      comment: r.comment || "",
      tutor: r.tutor?.name || "Verified Tutor",
      tutorSlug: r.tutor?.slug || r.tutorId,
      avatar: r.student.charAt(0).toUpperCase(),
      source: "student",
    }));
  } catch (error) {
    console.error("Error fetching top reviews:", error);
    return [];
  }
}

export async function getApprovedPlatformReviews(limit = 6) {
  try {
    const reviews = await prisma.platformReview.findMany({
      where: { approved: true },
      take: limit,
      orderBy: { createdAt: "desc" },
    });

    return reviews.map((r) => ({
      id: `platform-${r.id}`,
      student: r.name,
      grade: r.subtitle || (r.role === "TUTOR" ? "Verified Tutor" : "Student"),
      rating: r.rating,
      comment: r.comment,
      tutor: r.role === "TUTOR" ? "Tutor" : "Student",
      tutorSlug: null,
      avatar: (r.name || "U").charAt(0).toUpperCase(),
      source: "platform",
      role: r.role,
    }));
  } catch (error) {
    console.error("Error fetching platform reviews:", error);
    return [];
  }
}

export async function getPopularVideos(limit = 3) {
  try {
    const videos = await prisma.video.findMany({
      take: limit,
      include: {
        tutor: true,
        topic: {
          include: {
            subject: {
              include: {
                grade: true
              }
            }
          }
        },
        visitors: { select: { id: true } }
      },
      orderBy: [
        { visitors: { _count: "desc" } },
        { id: "desc" }
      ]
    });

    return videos.map(v => ({
      id: v.id,
      youtubeId: v.youtubeId,
      title: v.title,
      duration: v.duration || "10:00",
      tutorName: v.tutor?.name || "Verified Tutor",
      tutorSlug: v.tutor?.slug || v.tutorId,
      subjectName: v.topic?.subject?.name || "Subject",
      gradeName: v.topic?.subject?.grade?.name || "Grade",
      topicName: v.topic?.name || "Topic"
    }));
  } catch (error) {
    console.error("Error fetching popular videos:", error);
    return [];
  }
}

export async function getAllVideos() {
  try {
    const videos = await prisma.video.findMany({
      include: {
        tutor: true,
        topic: {
          include: {
            subject: {
              include: {
                grade: true
              }
            }
          }
        },
        visitors: { select: { id: true } }
      },
      orderBy: { id: "desc" }
    });

    return videos.map(v => ({
      id: v.id,
      youtubeId: v.youtubeId,
      title: v.title,
      description: v.description || "",
      duration: v.duration || "10:00",
      tutorName: v.tutor?.name || "Verified Tutor",
      tutorSlug: v.tutor?.slug || v.tutorId,
      tutorImage: v.tutor?.image || null,
      tutorType: v.tutor?.tutorType || "",
      subjectName: v.topic?.subject?.name || "General",
      gradeName: v.topic?.subject?.grade?.name || "All Grades",
      topicName: v.topic?.name || "",
      viewsCount: v.visitors?.length || 0
    }));
  } catch (error) {
    console.error("Error fetching all videos:", error);
    return [];
  }
}


export async function getNewlyJoinedTutors(limit = 6) {
  try {
    const tutors = await prisma.tutor.findMany({
      take: limit,
      orderBy: { createdAt: "desc" }
    });

    return tutors.map(serializeTutor);
  } catch (error) {
    console.error("Error fetching newly joined tutors:", error);
    return [];
  }
}

export async function getPaidTutorAds() {
  try {
    const ads = await prisma.tutorAd.findMany({
      where: { isActive: true },
      orderBy: { order: "asc" },
      include: {
        tutor: {
          include: {
            videos: {
              take: 2,
              orderBy: { id: "desc" },
              include: {
                topic: { include: { subject: true } }
              }
            }
          }
        }
      }
    });

    return ads.map(ad => ({
      id: ad.id,
      tutorId: ad.tutorId,
      tutorSlug: ad.tutor?.slug || ad.tutor?.id || ad.tutorId,
      tutorName: ad.tutor?.name || "Verified Tutor",
      tutorImage: ad.imageUrl || ad.tutor?.image || null,
      tutorSubject: ad.tutor?.subject || "",
      university: ad.tutor?.university || "",
      location: ad.tutor?.location || "",
      languages: ad.tutor?.languages || [],
      syllabuses: ad.tutor?.syllabuses || [],
      grades: ad.tutor?.grades || [],
      rating: ad.tutor?.rating || 5.0,
      tutorType: ad.tutor?.tutorType || "",
      phone: ad.tutor?.phone || "",
      title: ad.title,
      tagline: ad.tagline,
      ctaText: ad.ctaText || "View Tutor Profile",
      badge: ad.badge || "PAID AD",
      videos: (ad.tutor?.videos ?? []).map(v => ({
        id: v.id,
        youtubeId: v.youtubeId,
        title: v.title,
        duration: v.duration || null,
        subjectName: v.topic?.subject?.name || ad.tutor?.subject || "Subject",
      }))
    }));

  } catch (error) {
    console.error("Error fetching paid tutor ads:", error);
    return [];
  }
}