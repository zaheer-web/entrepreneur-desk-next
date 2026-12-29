"use client";
import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiGet, apiPut, errorMessage } from "@/libs/api";

const card = "mt-6 rounded-xl border border-gray-200 bg-white p-6 text-black";
const btn = "rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium hover:bg-gray-100";
const file = async (path) => (await fetch(path, { cache: "no-store" })).text();

export default function RobotsSitemap() {
  const [text, setText] = useState("");
  const robots = useQuery({ queryKey: ["admin-robots"], queryFn: () => apiGet("/admin/robots") });
  const maps = useQuery({ queryKey: ["admin-sitemaps"], queryFn: async () => Promise.all([file("/sitemap.xml"), file("/news-sitemap.xml")]) });
  useEffect(() => { if (robots.data) setText(robots.data.content); }, [robots.data]);
  const save = useMutation({
    mutationFn: (content) => apiPut("/admin/robots", { content }),
    onSuccess: (d) => { setText(d.content); toast.success("robots.txt updated"); },
    onError: (e) => toast.error(errorMessage(e, "Could not save robots.txt")),
  });
  return (
    <>
      <section className={card}>
        <h2 className="text-lg font-semibold">robots.txt</h2>
        <p className="mt-1 text-sm text-gray-500">Edit and save. It is live at /robots.txt immediately.</p>
        <textarea value={text} onChange={(e) => setText(e.target.value)} disabled={!robots.data} rows={12} spellCheck={false}
          className="mt-4 w-full rounded-lg border border-gray-200 p-3 font-mono text-xs" data-testid="robots-editor" />
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={btn} disabled={save.isPending || !robots.data} onClick={() => save.mutate(text)}>Save robots.txt</button>
          <button type="button" className={btn} disabled={save.isPending} onClick={() => save.mutate("")}>Reset to default</button>
          <a className={btn} href="/robots.txt" target="_blank" rel="noreferrer">Open</a>
        </div>
      </section>
      {["sitemap.xml", "news-sitemap.xml"].map((name, i) => (
        <section key={name} className={card}>
          <h2 className="text-lg font-semibold">{name}</h2>
          <p className="mt-1 text-sm text-gray-500">Generated automatically from your published content ({(maps.data?.[i].match(/<url>/g) || []).length} URLs).</p>
          <pre className="mt-4 max-h-72 overflow-auto whitespace-pre-wrap break-all rounded-lg bg-gray-50 p-3 text-xs">{maps.data?.[i].replace(/></g, ">\n<") || "Loading…"}</pre>
          <a className={`${btn} mt-3 inline-block`} href={`/${name}`} target="_blank" rel="noreferrer">Open</a>
        </section>
      ))}
    </>
  );
}
