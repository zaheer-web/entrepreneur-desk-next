import path from "node:path";
const here = process.cwd();

export default {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  poweredByHeader: false,
  compress: true,
  htmlLimitedBots: /.*/, // always put title/meta in <head> for every crawler
  serverExternalPackages: ["mongodb", "jsdom", "isomorphic-dompurify"],
  experimental: { staleTimes: { dynamic: 60 } }, // instant back/forward and repeat clicks
  webpack(config) {
    Object.assign(config.resolve.alias, {
      "react-router-dom": path.resolve(here, "src/libs/router.jsx"),
      "lucide-react$": path.resolve(here, "src/libs/lucide-react.jsx"),
      "lucide-react-upstream": path.resolve(here, "node_modules/lucide-react"),
    });
    return config;
  },
  async redirects() {
    return [{ source: "/:path*", has: [{ type: "host", value: "www.entrepreneurdesk.co" }], destination: "https://entrepreneurdesk.co/:path*", permanent: true }];
  },
  async headers() {
    return [
      { source: "/:file(.*\\.(?:png|ico|svg|webmanifest))", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};
