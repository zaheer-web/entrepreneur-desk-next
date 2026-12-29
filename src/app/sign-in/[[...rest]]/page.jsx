import { SignInPage } from "@/views/AuthPages";
import { AuthShell } from "../../_parts/Shells";
export const metadata = { title: "Sign in | Entrepreneur Desk", robots: { index: false, follow: false } };
export default function Page() { return <AuthShell><SignInPage /></AuthShell>; }
