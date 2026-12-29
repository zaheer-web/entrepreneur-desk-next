import "@/index.css";
import { Suspense } from "react";
import Providers from "./_parts/Providers";
import Progress from "./_parts/Progress";
import headTags from "./_parts/headTags";
import { one, settings } from "@/server/data";
import { SITE } from "@/server/robots";

export const dynamic = "force-dynamic";
export const viewport = { width: "device-width", initialScale: 1, themeColor: "#d8b052" };
export const metadata = {
  metadataBase: new URL(SITE),
  title: "Entrepreneur Desk — Stories, Interviews & 30 Under 30",
  description: "Entrepreneur Desk features in-depth stories and interviews with founders, the 30 Under 30 list, and global entrepreneurship news.",
  manifest: "/site.webmanifest",
  icons: {
    icon: [{ url: "/favicon.ico", sizes: "any" }, { url: "/favicon.svg", type: "image/svg+xml" }, { url: "/favicon-48x48.png", sizes: "48x48" }, { url: "/favicon-32x32.png", sizes: "32x32" }],
    apple: "/apple-touch-icon.png",
  },
};
// accepts either the code or the whole <meta ...> tag pasted in admin
const code = (v = "") => (v.match(/content=["']([^"']+)/)?.[1] || v).trim();

export default async function RootLayout({ children }) {
  const [s, tags] = await Promise.all([settings(), one("seo_tags", '{"id":"global"}')]);
  const ga = (s?.google_analytics_id || "").trim();
  const gaOk = /^G-[A-Z0-9]+$/i.test(ga);
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        {s?.google_site_verification && <meta name="google-site-verification" content={code(s.google_site_verification)} />}
        {s?.bing_site_verification && <meta name="msvalidate.01" content={code(s.bing_site_verification)} />}
        {gaOk && <script async src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} />}
        {gaOk && <script dangerouslySetInnerHTML={{ __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga}');` }} />}
        {headTags(tags?.head_html)}
      </head>
      <body suppressHydrationWarning>
        <Providers>
          <Suspense><Progress /></Suspense>
          {children}
        </Providers>
        {tags?.body_html && <div dangerouslySetInnerHTML={{ __html: tags.body_html }} />}
      </body>
    </html>
  );
}
