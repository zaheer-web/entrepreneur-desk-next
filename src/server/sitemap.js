import { col } from "./api";
import { SITE } from "./robots";
import { normalPages } from "./seo/seeds/normalPages.js";

const x = (v = "") => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const abs = (u) => { try { return new URL(u, SITE + "/").href; } catch { return ""; } };
const date = (v) => { const d = new Date(v); return v && !isNaN(d) ? d.toISOString() : ""; };
const live = { status: "published", deleted: { $ne: true }, noindex: { $ne: true } };
export const xml = (body) => new Response(`<?xml version="1.0" encoding="UTF-8"?>${body}`, { headers: { "Content-Type": "application/xml; charset=utf-8" } });

export async function sitemap() {
  const [pages, posts, lists] = await Promise.all([
    col("seo_pages").find({}, { projection: { path: 1, noindex: 1, updated_at: 1 } }).toArray(),
    col("posts").find(live, { projection: { slug: 1, updated_at: 1, image: 1 } }).limit(45000).toArray(),
    col("lists").find(live, { projection: { slug: 1, updated_at: 1 } }).toArray(),
  ]);
  const map = new Map(normalPages.map((p) => [p.path, {}]));
  for (const p of pages) p.noindex ? map.delete(p.path) : map.set(p.path, { mod: p.updated_at });
  for (const l of lists) map.set(`/lists?list=${encodeURIComponent(l.slug)}`, { mod: l.updated_at });
  for (const p of posts) map.set(`/story/${p.slug}`, { mod: p.updated_at, image: p.image });
  const urls = [...map].map(([path, v]) =>
    `<url><loc>${x(SITE + path)}</loc>${date(v.mod) ? `<lastmod>${date(v.mod)}</lastmod>` : ""}${v.image && !v.image.startsWith("data:") ? `<image:image><image:loc>${x(abs(v.image))}</image:loc></image:image>` : ""}</url>`);
  return xml(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${urls.join("")}</urlset>`);
}

// Google News: only articles from the last 48 hours
export async function newsSitemap() {
  const since = new Date(Date.now() - 48 * 3600e3);
  const posts = await col("posts").find({ ...live, $or: [{ created_at: { $gte: since } }, { published_at: { $gte: since.toISOString().slice(0, 10) } }] },
    { projection: { slug: 1, title: 1, published_at: 1 } }).sort({ published_at: -1 }).limit(1000).toArray();
  return xml(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${posts.map((p) =>
    `<url><loc>${x(`${SITE}/story/${p.slug}`)}</loc><news:news><news:publication><news:name>Entrepreneur Desk</news:name><news:language>en</news:language></news:publication><news:publication_date>${x(String(p.published_at).slice(0, 10))}</news:publication_date><news:title>${x(p.title)}</news:title></news:news></url>`).join("")}</urlset>`);
}
