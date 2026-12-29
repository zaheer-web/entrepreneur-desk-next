import { app } from "@/server/api";
export const dynamic = "force-dynamic";
const run = (req) => app.handle(req, new URL(req.url).pathname);
export { run as GET, run as POST, run as PUT, run as PATCH, run as DELETE };
