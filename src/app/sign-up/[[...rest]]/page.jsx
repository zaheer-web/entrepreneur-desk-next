import { SignUpPage } from "@/views/AuthPages";
import { AuthShell } from "../../_parts/Shells";
export const metadata = { title: "Sign up | Entrepreneur Desk", robots: { index: false, follow: false } };
export default function Page() { return <AuthShell><SignUpPage /></AuthShell>; }
