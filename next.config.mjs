/** @type {import('next').NextConfig} */
const nextConfig = {
  compress: true, // enable gzip/brotli — critical for reducing 6.6MB uncompressed HTML
  serverExternalPackages: ["@prisma/client", "pg", "@prisma/adapter-pg"],
  async redirects() {
    return [
      { source: "/syllabus/local-al", destination: "/syllabus/local/local-al-grade-12-13", permanent: true },
      { source: "/syllabus/local-al/:path*", destination: "/syllabus/local/local-al-grade-12-13", permanent: true },
      { source: "/syllabus/local-ol", destination: "/syllabus/local/local-ol-grade-10-11", permanent: true },
      { source: "/syllabus/local-ol/:path*", destination: "/syllabus/local/local-ol-grade-10-11", permanent: true },
      { source: "/syllabus/local-junior", destination: "/syllabus/local/junior-secondary-grade-6-9", permanent: true },
      { source: "/syllabus/local-junior/:path*", destination: "/syllabus/local/junior-secondary-grade-6-9", permanent: true },
      { source: "/syllabus/local-primary", destination: "/syllabus/local/primary-grade-1-5", permanent: true },
      { source: "/syllabus/local-primary/:path*", destination: "/syllabus/local/primary-grade-1-5", permanent: true },
      { source: "/syllabus/english-mastery", destination: "/syllabus/other/english-language-fluency", permanent: true },
      { source: "/syllabus/national-languages", destination: "/syllabus/other/national-languages", permanent: true },
      { source: "/syllabus/foreign-languages", destination: "/syllabus/other/foreign-languages", permanent: true },
      { source: "/syllabus/it-software", destination: "/syllabus/other/it-software-engineering", permanent: true },
      { source: "/syllabus/arts-music", destination: "/syllabus/other/arts-music-creative", permanent: true },
    ];
  },
};

export default nextConfig;
