import GetFeatured from "@/views/GetFeatured";
import Prefetch from "../../_parts/Prefetch";
import JsonLd from "../../_parts/JsonLd";
import { api, slim } from "@/server/data";
import { metadataFor, schemaFor } from "@/server/metadata";

export const generateMetadata = () => metadataFor("/get-featured");
export default async function Page() {
  return (
    <Prefetch entries={[]}>
      <JsonLd data={await schemaFor("/get-featured")} />
      <GetFeatured />
    </Prefetch>
  );
}
