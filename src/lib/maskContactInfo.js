/**
 * Redacts phone numbers, email addresses, and direct messaging/social links
 * from free-text tutor descriptions (bio, teachingStyle) for logged-out visitors
 * and public SEO metadata.
 */
export function maskContactInfo(text, replacement = "[Sign in to view contact]") {
  if (!text || typeof text !== "string") return text || "";

  return text
    // Email addresses
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, replacement)
    // WhatsApp / Telegram / social profile URLs
    .replace(/https?:\/\/(?:www\.)?(?:wa\.me|api\.whatsapp\.com|chat\.whatsapp\.com|t\.me|facebook\.com|fb\.com|instagram\.com|linkedin\.com)[^\s)]*/gi, replacement)
    // Sri Lankan & international phone numbers (+94 7X..., 07X-XXX-XXXX, 011-XXXXXXX, 10-digit numbers)
    .replace(/(?:\+94|0094|0)\s*7\d[\s.-]?\d{3}[\s.-]?\d{4}/g, replacement)
    .replace(/\b0\d{2}[\s.-]?\d{3}[\s.-]?\d{4}\b/g, replacement)
    .replace(/\b(?:\+\d{1,3}[\s.-]?)?\d{9,11}\b/g, replacement);
}
