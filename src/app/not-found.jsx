import NotFound from "@/views/NotFound";
import { SiteShell } from "./_parts/Shells";
export const metadata = { title: "Page not found | Entrepreneur Desk", robots: { index: false } };
export default function Page() { return <SiteShell><NotFound /></SiteShell>; }
