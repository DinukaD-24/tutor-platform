export default function robots() {
  const baseUrl = "https://www.tutorhub.lk";

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin/",
        "/api/",
        "/dashboard/",
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
