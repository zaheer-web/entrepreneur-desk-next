import { QueryClient, dehydrate, HydrationBoundary } from "@tanstack/react-query";

// entries: [[queryKey, data]] - rendered into the server HTML so Google sees the content
export default function Prefetch({ entries, children }) {
  const qc = new QueryClient();
  for (const [key, data] of entries) if (data != null) qc.setQueryData(key, data);
  return <HydrationBoundary state={dehydrate(qc)}>{children}</HydrationBoundary>;
}
