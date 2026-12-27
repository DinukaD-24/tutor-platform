import { z } from "zod";

const safeImageSchema = z
  .string()
  .max(2_000_000, "Image payload is too large")
  .refine(
    (val) =>
      val === "" ||
      val.startsWith("https://") ||
      /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(val),
    { message: "Image must be a valid HTTPS URL or JPEG/PNG/WebP image." }
  )
  .optional()
  .nullable();

/**
 * Validation schema for Tutor Applications (become-a-tutor)
 */
export const tutorApplicationSchema = z.object({
  name: z.string().min(2, "Full name must be at least 2 characters long").max(100),
  email: z.string().email("Invalid email address"),
  phone: z.string().max(30).optional().nullable(),
  university: z.string().max(150).optional().nullable(),
  tutorType: z.string().max(60).optional().default("Private Tutor"),
  subjects: z.string().min(2, "Subjects taught are required").max(500),
  syllabuses: z.string().min(2, "Syllabuses taught are required").max(500),
  grades: z.string().max(500).optional().default(""),
  mediums: z.string().max(200).optional().default("English, Sinhala"),
  location: z.string().max(150).optional().nullable(),
  onlineAvailable: z.boolean().optional().default(true),
  physicalAvailable: z.boolean().optional().default(false),
  experience: z.string().max(100).optional().nullable(),
  bio: z.string().min(10, "Bio description must be at least 10 characters").max(5000),
  image: safeImageSchema,
  teachingStyle: z.string().max(2000).optional().nullable(),
});

/**
 * Validation schema for Tutor Profile self-service updates
 */
export const tutorProfileUpdateSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  phone: z.string().max(30).optional().nullable(),
  university: z.string().max(150).optional().nullable(),
  subject: z.string().max(150).optional(),
  tutorType: z.string().max(60).optional(),
  experience: z.string().max(100).optional().nullable(),
  bio: z.string().max(5000).optional(),
  teachingStyle: z.string().max(2000).optional().nullable(),
  price: z.string().max(80).optional().nullable(),
  onlineAvailable: z.boolean().optional(),
  physicalAvailable: z.boolean().optional(),
  location: z.string().max(150).optional().nullable(),
  languages: z.array(z.string().max(50)).max(10).optional(),
  syllabuses: z.array(z.string().max(100)).max(15).optional(),
  grades: z.array(z.string().max(80)).max(15).optional(),
  specializations: z.array(z.string().max(100)).max(20).optional(),
  qualifications: z.array(z.string().max(250)).max(20).optional(),
  image: safeImageSchema,
});

/**
 * Validation schema for general Contact messages
 */
export const contactMessageSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters long").max(100),
  email: z.string().email("Invalid email address"),
  subject: z.string().min(2, "Subject line is required").max(200),
  message: z.string().min(10, "Message must be at least 10 characters long").max(5000),
});

/**
 * Validation schema for Student Tuition Requests
 */
export const tuitionRequestSchema = z.object({
  studentName: z.string().min(2, "Your name must be at least 2 characters"),
  posterRole: z.enum(["Student", "Parent", "Guardian"]).optional().default("Student"),
  studentEmail: z.string().email("Valid email address is required"),
  syllabus: z.string().min(2, "Syllabus selection is required"),
  gradeOrAge: z.string().min(1, "Grade or age target is required"),
  subject: z.string().min(2, "Subject is required"),
  medium: z.string().optional().default("Any"),
  classType: z.string().optional().default("Revision & Theory"),
  mode: z.string().optional().default("Online & Physical"),
  location: z.string().optional().nullable(),
  message: z.string().min(10, "Tuition request message must be at least 10 characters"),
});

/**
 * Validation schema for Video Lesson Creation/Update
 */
export const lessonSchema = z.object({
  title: z.string().min(3, "Lesson title must be at least 3 characters").max(200),
  youtubeId: z.string().min(3, "YouTube video link or ID is required"),
  subject: z.string().optional(),
  topicName: z.string().optional(),
  syllabusSlug: z.string().optional(),
  gradeSlug: z.string().optional(),
  tutorId: z.string().optional(),
  description: z.string().optional().nullable(),
  addToProfile: z.boolean().optional(),
});
