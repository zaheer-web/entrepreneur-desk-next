
import {
  seoCollection,
  tagCollection
} from '../models/seoModel.js';


const SITE_NAME = 'Entrepreneur Desk';
const THEME_COLOR = '#d8b052';

const DEFAULT_DESCRIPTION =
  'Explore founder stories, startup insights, business news and in-depth conversations with entrepreneurs building the future of business.';

const DEFAULT_OG_IMAGE = '/og-image.png';

// =========================================
// SITE URL FROM ENV
// =========================================

const getSiteUrl = () => {
  return (
    process.env.SITE_URL ||
    'https://entrepreneurdesk.co'
  ).replace(/\/+$/, '');
};

// =========================================
// HTML ESCAPE
// =========================================

const esc = (value = '') =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');

// =========================================
// NORMALIZE URL
// =========================================

const abs = (base, value) => {
  if (!value) return '';

  try {
    const baseUrl = new URL(base);
    const url = new URL(value, `${base}/`);

    const localHosts = [
      'localhost',
      '127.0.0.1',
      '0.0.0.0'
    ];

    // Localhost URLs ko production domain par convert karo
    if (localHosts.includes(url.hostname)) {
      url.protocol = baseUrl.protocol;
      url.host = baseUrl.host;
    }

    // Same website ke URLs se incorrect port remove karo
    if (url.hostname === baseUrl.hostname) {
      url.protocol = baseUrl.protocol;
      url.host = baseUrl.host;
    }

    return url.href;
  } catch {
    return `${base}/${String(value).replace(/^\/+/, '')}`;
  }
};

// =========================================
// CANONICAL URL GENERATOR
// =========================================

const getCanonicalUrl = (pagePath, existingCanonical = '') => {
  const base = getSiteUrl();

  if (!existingCanonical) {
    return `${base}${pagePath}`;
  }

  try {
    const canonical = new URL(existingCanonical, `${base}/`);
    const site = new URL(base);

    // Localhost canonical ko current page path ke production URL se replace karo
    if (
      ['localhost', '127.0.0.1', '0.0.0.0'].includes(
        canonical.hostname
      )
    ) {
      return `${base}${pagePath}`;
    }

    // Same domain hai to production host aur protocol use karo
    if (canonical.hostname === site.hostname) {
      canonical.protocol = site.protocol;
      canonical.host = site.host;

      return canonical.href;
    }

    // External canonical URL ko intentionally preserve karo
    return canonical.href;

  } catch {
    return `${base}${pagePath}`;
  }
};

// =========================================
// META KEYWORDS
// =========================================

const getKeywords = (seo) => {
  const keywords =
    seo.metaKeywords ||
    seo.meta_keywords ||
    [];

  if (Array.isArray(keywords)) {
    return keywords.join(', ');
  }

  return String(keywords || '');
};

// =========================================
// REMOVE DUPLICATE SEO TAGS
// =========================================

const removeExistingSeoTags = (html) => {
  const patterns = [
    /<title\b[^>]*>[\s\S]*?<\/title>/gi,

    /<meta\b[^>]*name=["']description["'][^>]*>/gi,
    /<meta\b[^>]*name=["']keywords["'][^>]*>/gi,
    /<meta\b[^>]*name=["']robots["'][^>]*>/gi,
    /<meta\b[^>]*name=["']theme-color["'][^>]*>/gi,

    /<link\b[^>]*rel=["']canonical["'][^>]*>/gi,

    /<meta\b[^>]*property=["']og:[^"']+["'][^>]*>/gi,
    /<meta\b[^>]*name=["']twitter:[^"']+["'][^>]*>/gi,

    /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi
  ];

  for (const pattern of patterns) {
    html = html.replace(pattern, '');
  }

  return html;
};

// =========================================
// SEO CONTROLLER
// =========================================

export const createSeoController = ({ db, col }) => ({

  // =====================================
  // GET ALL SEO PAGES
  // =====================================

  list: async (_req, res) => {

    const pages = await seoCollection(db)
      .find({}, {
        projection: { _id: 0 }
      })
      .sort({ path: 1 })
      .toArray();

    // Admin panel ko corrected canonical URL return karo
    const updatedPages = pages.map((page) => ({
      ...page,

      canonicalUrl: getCanonicalUrl(
        page.path,
        page.canonicalUrl || page.canonical_url || ''
      )
    }));

    res.json(updatedPages);
  },

  // =====================================
  // SAVE SEO PAGE
  // =====================================

  save: async (req, res) => {

    const data = req.body || {};

    if (!data.path || !data.title) {
      return res.status(400).json({
        detail: 'Path and meta title are required'
      });
    }

    const pathKey = data.path.startsWith('/')
      ? data.path
      : `/${data.path}`;

    // Automatically generate canonical from .env
    const canonicalUrl = getCanonicalUrl(
      pathKey,
      data.canonicalUrl || data.canonical_url || ''
    );

    const clean = {
      ...data,

      path: pathKey,

      canonicalUrl,

      updated_at: new Date().toISOString()
    };

    await seoCollection(db).updateOne(
      { path: pathKey },
      {
        $set: clean
      },
      {
        upsert: true
      }
    );

    res.json(clean);
  },

  // =====================================
  // DELETE SEO PAGE
  // =====================================

  remove: async (req, res) => {

    const pagePath = `/${req.params.path.replace(/^\/+/, '')}`;

    await seoCollection(db).deleteOne({
      path: pagePath
    });

    res.json({
      ok: true
    });
  },

  // =====================================
  // GET GLOBAL SEO TAGS
  // =====================================

  tags: async (_req, res) => {

    const tags = await tagCollection(db)
      .find({}, {
        projection: { _id: 0 }
      })
      .toArray();

    res.json(tags);
  },

  // =====================================
  // SAVE GLOBAL SEO TAGS
  // =====================================

  saveTags: async (req, res) => {

    const tags = {
      ...req.body,
      updated_at: new Date().toISOString()
    };

    await tagCollection(db).updateOne(
      { id: 'global' },
      {
        $set: {
          id: 'global',
          ...tags
        }
      },
      {
        upsert: true
      }
    );

    res.json(tags);
  }
});
