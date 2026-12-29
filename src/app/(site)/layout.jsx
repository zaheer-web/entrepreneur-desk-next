import { SiteShell } from "../_parts/Shells";
import Prefetch from "../_parts/Prefetch";
import { settings } from "@/server/data";

export default async function Layout({ children }) {
  const s = JSON.parse(JSON.stringify((await settings()) || {}));
  return <Prefetch entries={[[["settings"], s]]}><SiteShell>{children}</SiteShell></Prefetch>;
}
