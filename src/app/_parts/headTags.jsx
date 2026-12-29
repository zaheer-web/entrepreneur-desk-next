// Turns the raw <head> snippet saved in Admin > SEO Manager into real head elements
const NAMES = { charset: "charSet", "http-equiv": "httpEquiv", crossorigin: "crossOrigin", referrerpolicy: "referrerPolicy", nomodule: "noModule", fetchpriority: "fetchPriority", class: "className" };

export default function headTags(html = "") {
  const re = /<!--[\s\S]*?-->|<(script|style|noscript)\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/\1>|<(meta|link)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi;
  return [...html.matchAll(re)].map((m, i) => {
    const Tag = (m[1] || m[4] || "").toLowerCase();
    if (!Tag) return null;
    const props = {};
    for (const a of (m[2] ?? m[5] ?? "").matchAll(/([^\s=\/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) {
      const k = a[1].toLowerCase();
      if (!k.startsWith("on") && k !== "style") props[NAMES[k] || k] = a[2] ?? a[3] ?? a[4] ?? true;
    }
    return m[1] ? <Tag key={i} {...props} dangerouslySetInnerHTML={{ __html: m[3] }} /> : <Tag key={i} {...props} />;
  });
}
