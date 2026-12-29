export const SITE = (process.env.SITE_URL || "https://entrepreneurdesk.co").replace(/\/+$/, "");

// Admin can save the full file; otherwise the original rules are generated
export function buildRobots(s = {}) {
  if (s.robots_txt) return s.robots_txt;
  return [
    "User-agent: *", "Allow: /", "Allow: /api/media/", "Disallow: /admin", "Disallow: /sign-in", "Disallow: /sign-up", "Disallow: /api/",
    s.robots_extra || "", `Sitemap: ${SITE}/sitemap.xml`, `Sitemap: ${SITE}/news-sitemap.xml`, "",
  ].filter((l, i) => l || i > 8).join("\n");
}
