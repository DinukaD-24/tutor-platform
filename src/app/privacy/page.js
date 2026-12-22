import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export const metadata = {
  title: "Privacy Policy | TutorHub.LK",
  description: "Learn how TutorHub.LK collects, uses, transfers, and protects your personal data under Sri Lanka's PDPA No. 9 of 2022.",
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-background text-dark py-24 px-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-primary transition-colors"
        >
          <ArrowLeft size={14} />
          Back to Home
        </Link>

        <div className="space-y-4 border-b border-gray-100 pb-8">
          <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
            <ShieldCheck size={24} />
          </div>
          <h1 className="text-4xl font-black text-dark tracking-tight">Privacy Policy</h1>
          <p className="text-gray-500 text-sm">
            Last updated: December 22, 2026 · Aligned with Sri Lanka&apos;s Personal Data Protection Act (PDPA No. 9 of 2022)
          </p>
        </div>

        <div className="space-y-6 text-gray-600 text-sm leading-relaxed">
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-dark">1. Information We Collect</h2>
            <p>
              When you use TutorHub.LK, we collect only the personal data needed to connect students with verified tutors:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Account &amp; Identity Data:</strong> Name, email address, and Google OAuth profile details when signing in.</li>
              <li><strong>Tutor Applications &amp; Profiles:</strong> Full name, email, phone number, city/location, university/qualifications, subjects, teaching medium, bio, and optional profile photo.</li>
              <li><strong>Student Enquiries &amp; Requests:</strong> Name, email, WhatsApp/phone number, syllabus/grade details, and messages submitted through Tuition Requests or Contact Tutor forms.</li>
              <li><strong>Platform Activity:</strong> Followed tutors, watched video lesson history, and reviews submitted to personalize your dashboard.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-dark">2. Lawful Basis &amp; How We Use Your Data</h2>
            <p>We process personal data based on your consent and to perform the services you request:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Authenticating accounts securely via Google Sign-In and Supabase Auth.</li>
              <li>Reviewing tutor applications and displaying approved tutor profiles to students.</li>
              <li>Delivering student enquiries and tutor offers via transactional email.</li>
              <li>Preventing spam, abuse, and unauthorized access through rate limiting and role-based access control.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-dark">3. Children &amp; Students Under 18</h2>
            <p>
              TutorHub.LK serves school students across Grades 1–13 as well as university and adult learners. If you are under 18 years of age, you must obtain permission from a parent or legal guardian before creating an account, posting a tuition request, or sharing contact details (such as a WhatsApp or phone number) with tutors. Parents or guardians may contact us at any time to review or erase a minor&apos;s data.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-dark">4. Third-Party Processors &amp; Cross-Border Transfers</h2>
            <p>
              We do not sell, rent, or trade your personal data. To operate the platform, your data may be securely processed outside Sri Lanka by the following service providers with industry-standard encryption and safeguards:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Supabase (Singapore — ap-southeast-1):</strong> PostgreSQL database hosting and authentication session management.</li>
              <li><strong>Vercel (Global Edge / United States):</strong> Web application hosting and delivery.</li>
              <li><strong>Google OAuth:</strong> Identity verification when signing in with Google.</li>
              <li><strong>Resend (United States):</strong> Transactional email delivery for applications, student enquiries, and tutor offers.</li>
              <li><strong>YouTube (Google):</strong> Embedded educational lesson videos (loaded on-demand via privacy-enhanced embeds where supported).</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-dark">5. Cookies</h2>
            <p>
              We use strictly necessary authentication cookies managed by Supabase Auth to keep you signed in and protect your account. We do not use third-party advertising trackers. Embedded YouTube videos only load when you choose to watch a lesson.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-dark">6. Data Retention &amp; Security</h2>
            <p>
              We retain active account and profile data for as long as your account remains active. Rejected tutor applications, closed tuition requests, and general contact messages are periodically reviewed and deleted when no longer needed for platform operations. We protect your data using HTTPS/TLS encryption, server-side role-based access control, and database Row Level Security.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-dark">7. Your Privacy Rights (PDPA &amp; GDPR)</h2>
            <p>Under Sri Lanka&apos;s PDPA No. 9 of 2022 (and GDPR where applicable), you have the right to:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Access</strong> a copy of the personal data we hold about you.</li>
              <li><strong>Rectify</strong> inaccurate or incomplete profile details (tutors can also edit profiles directly in their dashboard).</li>
              <li><strong>Request Erasure</strong> of your account and personal data.</li>
              <li><strong>Withdraw Consent</strong> for processing at any time.</li>
            </ul>
            <p>
              To exercise any of these rights or request account deletion, email our Data Protection Contact at{" "}
              <a href="mailto:tutorhubadmin@gmail.com?subject=Privacy%20%2F%20Data%20Deletion%20Request" className="text-primary font-semibold underline">
                tutorhubadmin@gmail.com
              </a>{" "}
              from your registered email address. We respond to all verified requests within 14 business days.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
