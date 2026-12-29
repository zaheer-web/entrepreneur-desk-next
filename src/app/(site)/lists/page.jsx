import Lists from "@/views/Lists";
import Prefetch from "../../_parts/Prefetch";
import JsonLd from "../../_parts/JsonLd";
import { api } from "@/server/data";
import { metadataFor, schemaFor } from "@/server/metadata";

async function load(searchParams) {
  const { list: wanted } = await searchParams;
  const lists = await api("/lists");
  const slug = wanted || lists[0]?.slug || "30-under-30";
  const current = await api(`/lists/${encodeURIComponent(slug)}`);
  const opts = wanted && current ? { query: `?list=${encodeURIComponent(slug)}`, fallback: { title: `${current.title} | Entrepreneur Desk`, description: current.description } } : undefined;
  return { lists, slug, current, opts };
}
export async function generateMetadata({ searchParams }) {
  const { opts, current } = await load(searchParams);
  const m = await metadataFor("/lists", opts);
  if (!opts) return m;
  // an individual list uses its own title, not the /lists page override
  const title = `${current.title} | Entrepreneur Desk`, description = current.description || m.description;
  return { ...m, title: { absolute: title }, description, openGraph: { ...m.openGraph, title, description }, twitter: { ...m.twitter, title, description } };
}
export default async function Page({ searchParams }) {
  const { lists, slug, current, opts } = await load(searchParams);
  const details = await Promise.all(lists.map(async (l) => [["list", l.slug], await api(`/lists/${encodeURIComponent(l.slug)}`)]));
  return (
    <Prefetch entries={[[["lists"], lists], ...details, [["list", slug], current]]}>
      <JsonLd data={await schemaFor("/lists", opts)} />
      <Lists />
    </Prefetch>
  );
}
