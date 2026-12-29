import News from "@/views/News";
import Prefetch from "../../_parts/Prefetch";
import JsonLd from "../../_parts/JsonLd";
import { api, slim } from "@/server/data";
import { metadataFor, schemaFor } from "@/server/metadata";

export const generateMetadata = () => metadataFor("/news");
export default async function Page() {
  return (
    <Prefetch entries={[[["news", "Global"], slim(await api("/news"))]]}>
      <JsonLd data={await schemaFor("/news")} />
      <News />
    </Prefetch>
  );
}
