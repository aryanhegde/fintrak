import { QueryClient, useQueryClient } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import QueryProviders from "@/providers/query-provider";

const auth = vi.hoisted(() => ({
  isLoaded: true,
  userId: "user-a" as string | null | undefined,
  sessionId: "session-a" as string | null | undefined,
}));

vi.mock("@clerk/nextjs", () => ({ useAuth: () => auth }));

const clients = new Set<QueryClient>();
let identity = 0;

function renderProvider() {
  let client: QueryClient | undefined;
  function CacheProbe() {
    client = useQueryClient();
    clients.add(client);
    return <span>{client.getQueryData<string>(["summary"]) ?? "empty"}</span>;
  }

  const element = QueryProviders({ children: <CacheProbe /> });
  const markup = renderToStaticMarkup(element);
  if (!client) throw new Error("The provider did not render its children");
  return { client, markup, key: element.key };
}

describe("query cache session isolation", () => {
  beforeEach(() => {
    vi.stubGlobal("window", {});
    identity += 1;
    auth.isLoaded = true;
    auth.userId = `user-${identity}`;
    auth.sessionId = `session-${identity}`;
  });

  afterEach(() => {
    clients.forEach((client) => client.clear());
    clients.clear();
    vi.unstubAllGlobals();
  });

  it("keeps the browser cache across renders in the same session", () => {
    const first = renderProvider();
    first.client.setQueryData(["summary"], "current user's balance");

    const next = renderProvider();

    expect(next.client).toBe(first.client);
    expect(next.key).toBe(first.key);
    expect(next.markup).toContain("current user&#x27;s balance");
  });

  it.each(["userId", "sessionId"] as const)(
    "drops the previous cache and remounts consumers when %s changes",
    (field) => {
      const previous = renderProvider();
      previous.client.setQueryData(["summary"], "previous user's balance");
      auth[field] = "changed-identity";

      const next = renderProvider();

      expect(next.client).not.toBe(previous.client);
      expect(next.key).not.toBe(previous.key);
      expect(next.markup).toBe("<span>empty</span>");
      expect(previous.client.getQueryData(["summary"])).toBeUndefined();
    }
  );

  it("drops authenticated data when signing out", () => {
    const previous = renderProvider();
    previous.client.setQueryData(["summary"], "private balance");
    auth.userId = null;
    auth.sessionId = null;

    const signedOut = renderProvider();

    expect(signedOut.client).not.toBe(previous.client);
    expect(signedOut.markup).toBe("<span>empty</span>");
    expect(previous.client.getQueryData(["summary"])).toBeUndefined();
  });

  it("renders children with an isolated cache while auth is loading", () => {
    const previous = renderProvider();
    previous.client.setQueryData(["summary"], "private balance");
    auth.isLoaded = false;
    auth.userId = undefined;
    auth.sessionId = undefined;

    const loading = renderProvider();

    expect(loading.markup).toBe("<span>empty</span>");
    expect(loading.client).not.toBe(previous.client);
    expect(loading.key).not.toBe(previous.key);
    expect(previous.client.getQueryData(["summary"])).toBeUndefined();

    loading.client.setQueryData(["summary"], "loading response");
    auth.isLoaded = true;
    auth.userId = "next-user";
    auth.sessionId = "next-session";

    const next = renderProvider();
    expect(next.client).not.toBe(loading.client);
    expect(next.markup).toBe("<span>empty</span>");
  });

  it("aborts old session reads and discards responses arriving after a switch", async () => {
    const previous = renderProvider();
    let signal: AbortSignal | undefined;
    let finish: (value: string) => void = () => {};
    const pending = previous.client.fetchQuery({
      queryKey: ["summary"],
      queryFn: (context) => {
        signal = context.signal;
        return new Promise<string>((resolve) => { finish = resolve; });
      },
    }).catch(() => undefined);
    expect(signal?.aborted).toBe(false);

    auth.userId = "next-user";
    auth.sessionId = "next-session";
    const next = renderProvider();
    expect(signal?.aborted).toBe(true);

    finish("previous user's balance");
    await pending;

    expect(previous.client.getQueryData(["summary"])).toBeUndefined();
    expect(next.client.getQueryData(["summary"])).toBeUndefined();
  });

  it("creates a fresh cache for each server render", () => {
    vi.unstubAllGlobals();
    const first = renderProvider();
    first.client.setQueryData(["summary"], "request-specific balance");

    const next = renderProvider();

    expect(next.client).not.toBe(first.client);
    expect(next.markup).toBe("<span>empty</span>");
  });
});
