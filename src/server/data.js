import { cache } from "react";
import { app, col } from "./api";

// Calls the same API handlers in-process, so server HTML matches the API exactly
export const api = cache(async (path) => {
  const url = new URL(`http://internal/api${path}`);
  const res = await app.handle(new Request(url), url.pathname);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API ${path} failed: ${res.status}`);
  return res.json();
});
export const one = cache(async (name, filter) => (await col(name).findOne(JSON.parse(filter), { projection: { _id: 0 } })) || null);
export const settings = () => one("settings", '{"id":"site"}');
// Lists don't need article bodies: keeps HTML small and fast
export const slim = (rows) => (Array.isArray(rows) ? rows.map(({ content_html, ...r }) => r) : []);
