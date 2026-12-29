"use client";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/libs/api";
export function useSettings() {
    return useQuery({ queryKey: ["settings"], queryFn: () => apiGet("/settings"), staleTime: 60_000 });
}
/** Title, meta, canonical and JSON-LD are server-rendered (src/server/metadata.js). */
export function useSeo() {}
/** Custom favicon from admin settings. Verification + analytics are server-rendered. */
export function useSiteHead() {
    const { data: s } = useSettings();
    useEffect(() => {
        if (!s?.favicon_url) return;
        document.head.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]').forEach((l) => { l.href = s.favicon_url; });
    }, [s]);
}
