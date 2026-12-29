import { col } from "@/server/api";
import { buildRobots } from "@/server/robots";
export const dynamic = "force-dynamic";
export async function GET() {
  const s = (await col("settings").findOne({ id: "site" })) || {};
  return new Response(buildRobots(s), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
