"use client";
import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/libs/queryClient";

export default function Providers({ children }) {
  const [client] = useState(() => (typeof window === "undefined" ? new QueryClient() : queryClient));
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
