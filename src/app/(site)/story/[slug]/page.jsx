import { notFound } from "next/navigation";
import StoryDetail from "@/views/StoryDetail";
import Prefetch from "../../../_parts/Prefetch";
import JsonLd from "../../../_parts/JsonLd";
import { api, slim } from "@/server/data";
import { metadataFor, schemaFor } from "@/server/metadata";

async function load(params) {
  const slug = decodeURIComponent((await params).slug);
  const post = await api(`/stories/${encodeURIComponent(slug)}`);
  if (!post) notFound();
  return { slug, post, path: `/story/${slug}` };
}
export async function generateMetadata({ params }) {
  const { path, post } = await load(params);
  return metadataFor(path, { post });
}
export default async function Page({ params }) {
  const { slug, post, path } = await load(params);
  const qs = post.category ? `?category=${encodeURIComponent(post.category)}` : "";
  const related = slim(await api(`/stories${qs}`));
  return (
    <Prefetch entries={[[["story", slug], post], [["stories", "", post.category || "All", ""], related]]}>
      <JsonLd data={await schemaFor(path, { post })} />
      <StoryDetail key={slug} />
    </Prefetch>
  );
}
