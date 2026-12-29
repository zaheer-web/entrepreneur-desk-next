import { one, settings } from "./data";
import { SITE } from "./robots";
import { normalPages } from "./seo/seeds/normalPages.js";

const abs = (v) => {
  if (!v) return "";
  try {
    const u = new URL(v, SITE + "/");
    return ["localhost", "127.0.0.1", "0.0.0.0"].includes(u.hostname) ? SITE + u.pathname + u.search : u.href;
  } catch { return ""; }
};
const list = (v) => (Array.isArray(v) ? v.join(", ") : String(v || ""));
const saved = (path) => one("seo_pages", JSON.stringify({ path }));

// Priority: Admin SEO Manager > post fields > page defaults (same as the old renderer)
export async function seoFor(path, { post, fallback = {}, query = "" } = {}) {
  const [admin, s = {}] = await Promise.all([saved(path), settings().then((x) => x || {})]);
  const def = normalPages.find((p) => p.path === path) || {};
  const site = s.site_title || "Entrepreneur Desk";
  const p = post && {
    ...(post.seo || {}),
    title: post.seo?.title || `${post.seo_title || post.title} | ${site}`,
    description: post.seo?.description || post.meta_description || post.dek,
    metaKeywords: post.seo?.metaKeywords || post.meta_keywords || post.tags,
    canonicalUrl: post.seo?.canonicalUrl || post.canonical_url,
    ogTitle: post.seo?.ogTitle || post.og_title || post.seo_title || post.title,
    ogDescription: post.seo?.ogDescription || post.og_description,
    ogImage: post.seo?.ogImage || post.og_image || post.image,
    ogImageAlt: post.og_image_alt || post.title,
    twitterTitle: post.seo?.twitterTitle || post.twitter_title,
    twitterDescription: post.seo?.twitterDescription || post.twitter_description,
    twitterImage: post.seo?.twitterImage || post.twitter_image,
    noindex: post.noindex,
  };
  const m = { ...def, ...fallback, ...(p || {}), ...(admin || {}) };
  const title = m.title || site;
  const description = m.description || s.site_description || "";
  let canonical = `${SITE}${path === "/" ? "" : path}${query}`;
  const custom = m.canonicalUrl || m.canonical_url;
  // a canonical saved for "/lists" must not swallow the individual lists
  if (custom && !query) canonical = abs(custom) || canonical;
  return { ...m, site, s, title, description, canonical, image: abs(m.ogImage || m.og_image || s.default_og_image || "/og-image.png") };
}

export async function metadataFor(path, opts) {
  const m = await seoFor(path, opts);
  const post = opts?.post;
  const image = m.image.startsWith("data:") ? abs("/og-image.png") : m.image;
  return {
    title: { absolute: m.title },
    description: m.description,
    keywords: list(m.metaKeywords || m.meta_keywords || m.s.meta_keywords),
    alternates: { canonical: m.canonical },
    robots: m.noindex ? { index: false, follow: false } : { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    openGraph: {
      title: m.ogTitle || m.og_title || m.title, description: m.ogDescription || m.og_description || m.description,
      url: m.canonical, siteName: m.site, locale: "en_IN", type: post ? "article" : "website",
      images: [{ url: image, alt: m.ogImageAlt || m.title }],
      ...(post ? { publishedTime: post.published_at, modifiedTime: post.updated_at || post.published_at, authors: [post.author], tags: post.tags } : {}),
    },
    twitter: {
      card: "summary_large_image", site: m.s.twitter_handle || undefined,
      title: m.twitterTitle || m.ogTitle || m.title, description: m.twitterDescription || m.ogDescription || m.description,
      images: [abs(m.twitterImage || m.twitter_image) || image],
    },
  };
}

export async function schemaFor(path, opts) {
  const m = await seoFor(path, opts);
  const post = opts?.post;
  const org = { "@type": "Organization", name: m.s.organization_name || m.site, url: SITE, logo: { "@type": "ImageObject", url: abs(m.s.logo_url || "/icon-512.png") } };
  const custom = post ? post.json_schema || m.schema : m.schema;
  const main = custom || (post
    ? { "@context": "https://schema.org", "@type": post.type === "news" ? "NewsArticle" : post.schema_type || "Article", headline: post.title, description: m.description,
        image: [m.image], datePublished: post.published_at, dateModified: post.updated_at || post.published_at,
        author: { "@type": "Person", name: post.author }, publisher: org, mainEntityOfPage: m.canonical }
    : { "@context": "https://schema.org", "@type": "WebPage", name: m.title, description: m.description, url: m.canonical, publisher: org });
  const crumbs = path !== "/" && { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement:
    [["Home", SITE], ...(post ? [post.type === "news" ? ["News", `${SITE}/news`] : ["Stories", `${SITE}/stories`]] : []), [post?.title || m.title, m.canonical]]
      .map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) };
  return [main, crumbs, path === "/" && { "@context": "https://schema.org", ...org }].filter(Boolean);
}
