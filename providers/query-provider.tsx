"use client";

import { useAuth } from "@clerk/nextjs";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // With SSR, we usually want to set some default staleTime
        // above 0 to avoid refetching immediately on the client
        staleTime: 60 * 1000,
      },
    },
  });
}

let browserQueryClient: { scope: string; client: QueryClient } | undefined;

function getQueryClient(scope: string) {
  if (typeof window === "undefined") {
    // Server: always make a new query client
    return makeQueryClient();
  }

  if (!browserQueryClient || browserQueryClient.scope !== scope) {
    // Clearing also aborts in-flight reads from the previous session.
    browserQueryClient?.client.clear();
    browserQueryClient = { scope, client: makeQueryClient() };
  }

  return browserQueryClient.client;
}

type Props = {
  children: React.ReactNode;
};

export default function QueryProviders({ children }: Props) {
  const { isLoaded, userId, sessionId } = useAuth();
  const scope = isLoaded
    ? JSON.stringify([userId ?? null, sessionId ?? null])
    : "loading";
  // Keep the client stable through renders and suspense within this session.
  const queryClient = getQueryClient(scope);

  return (
    // Remount query observers so they cannot retain the previous session's client.
    <QueryClientProvider key={scope} client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
