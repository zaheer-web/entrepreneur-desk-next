import { AdminShell } from "../_parts/Shells";
export const metadata = { title: "Newsroom | Entrepreneur Desk", robots: { index: false, follow: false } };
export default function Layout({ children }) { return <AdminShell>{children}</AdminShell>; }
