"use client";
import NextLink from "next/link";
import { usePathname, useRouter, useParams as useNextParams, useSearchParams as useNextSearch } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export function Link({ to, replace, onMouseEnter, onTouchStart, ...props }) {
  const [warm, setWarm] = useState(false); // full prefetch on hover/touch = instant click
  return <NextLink href={to} replace={replace} prefetch={warm ? true : null}
    onMouseEnter={(e) => { setWarm(true); onMouseEnter?.(e); }}
    onTouchStart={(e) => { setWarm(true); onTouchStart?.(e); }} {...props} />;
}
export function NavLink({ to, end, className, children, ...props }) {
  const path = usePathname();
  const isActive = path === to || (!end && path.startsWith(to + "/"));
  return <Link to={to} aria-current={isActive ? "page" : undefined} {...props}
    className={typeof className === "function" ? className({ isActive }) : className}>
    {typeof children === "function" ? children({ isActive }) : children}
  </Link>;
}
export function useNavigate() {
  const router = useRouter();
  return useCallback((to, o) => (typeof to === "number" ? window.history.go(to) : o?.replace ? router.replace(to) : router.push(to)), [router]);
}
export const useParams = () => useNextParams();
export function useLocation() {
  const pathname = usePathname();
  return useMemo(() => ({ pathname, key: pathname }), [pathname]);
}
export function useSearchParams() {
  const search = useNextSearch();
  const path = usePathname();
  const router = useRouter();
  const params = useMemo(() => new URLSearchParams(search.toString()), [search]);
  const set = useCallback((next, o) => {
    const v = typeof next === "function" ? next(new URLSearchParams(window.location.search)) : next;
    const qs = new URLSearchParams(v).toString();
    router[o?.replace ? "replace" : "push"](qs ? `${path}?${qs}` : path, { scroll: false });
  }, [router, path]);
  return [params, set];
}
export const ChildrenContext = createContext(null);
const OutletContext = createContext(undefined);
export function Outlet({ context }) {
  const children = useContext(ChildrenContext);
  return <OutletContext.Provider value={context}>{children}</OutletContext.Provider>;
}
export const useOutletContext = () => useContext(OutletContext);
export function Navigate({ to, replace }) {
  const navigate = useNavigate();
  useEffect(() => { navigate(to, { replace }); }, [to, replace, navigate]);
  return null;
}
