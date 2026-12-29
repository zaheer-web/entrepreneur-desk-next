import Home from "@/views/Home";
import Prefetch from "../_parts/Prefetch";
import JsonLd from "../_parts/JsonLd";
import { api, slim } from "@/server/data";
import { metadataFor, schemaFor } from "@/server/metadata";

export const generateMetadata = () => metadataFor("/");
export default async function Page() {
  const [stories, news, lists] = await Promise.all([api("/stories"), api("/news"), api("/lists")]);
  const slug = lists[0]?.slug;
  return (
    <Prefetch entries={[[["stories", "", "All", ""], slim(stories)], [["news", "Global"], slim(news)], [["lists"], lists], [["list", slug], slug && (await api(`/lists/${encodeURIComponent(slug)}`))]]}>
      <JsonLd data={await schemaFor("/")} />
      <Home />
    </Prefetch>
  );
}
