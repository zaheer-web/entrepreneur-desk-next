import Stories from "@/views/Stories";
import Prefetch from "../../_parts/Prefetch";
import JsonLd from "../../_parts/JsonLd";
import { api, slim } from "@/server/data";
import { metadataFor, schemaFor } from "@/server/metadata";

export async function generateMetadata({ searchParams }) {
  const m = await metadataFor("/stories");
  const p = await searchParams;
  return p.q ? { ...m, robots: { index: false, follow: true } } : m;
}
export default async function Page({ searchParams }) {
  const { q = "", category = "All", type = "" } = await searchParams;
  const qs = new URLSearchParams({ q, category, type }).toString();
  const [stories, cats] = await Promise.all([api(`/stories?${qs}`), api("/categories")]);
  return (
    <Prefetch entries={[[["stories", q, category, type], slim(stories)], [["categories"], cats]]}>
      <JsonLd data={await schemaFor("/stories")} />
      <Stories />
    </Prefetch>
  );
}
