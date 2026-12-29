"use client";
import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

// Instant click feedback while the next page loads
export default function Progress() {
  const path = usePathname(), query = useSearchParams().toString();
  const [on, setOn] = useState(false);
  useEffect(() => setOn(false), [path, query]);
  useEffect(() => {
    const click = (e) => {
      const a = e.target.closest?.("a[href]");
      if (!a || a.target || a.hasAttribute("download") || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const u = new URL(a.href);
      if (u.origin === location.origin && u.pathname + u.search !== location.pathname + location.search && !/\.(xml|txt)$/.test(u.pathname)) setOn(true);
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, []);
  return on ? <div aria-hidden className="fixed left-0 top-0 z-[100] h-0.5 w-full animate-pulse bg-gold" /> : null;
}
