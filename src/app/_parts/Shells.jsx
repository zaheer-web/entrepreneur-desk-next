"use client";
import SiteLayout from "@/components/layout/SiteLayout";
import AdminLayout from "@/components/admin/AdminLayout";
import ClerkAuthProvider from "@/components/auth/ClerkAuthProvider";
import { ChildrenContext } from "@/libs/router";

export const SiteShell = ({ children }) => <ChildrenContext.Provider value={children}><SiteLayout /></ChildrenContext.Provider>;
export const AdminShell = ({ children }) => <ChildrenContext.Provider value={children}><ClerkAuthProvider><AdminLayout /></ClerkAuthProvider></ChildrenContext.Provider>;
export const AuthShell = ({ children }) => <ClerkAuthProvider>{children}</ClerkAuthProvider>;
