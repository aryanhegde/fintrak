import type { ErrorHandler } from "hono";

export const safeApiErrorHandler: ErrorHandler = (error, context) => {
  console.error("Unhandled API error", {
    method: context.req.method,
    path: context.req.path,
    message: error instanceof Error ? error.message : String(error),
  });

  return context.json({ error: "Internal server error" }, 500);
};

export async function parseApiResponse<T>(response: Response): Promise<T> {
  if (response.ok) {
    return (await response.json()) as T;
  }

  const payload = (await response.json().catch(() => null)) as {
    error?: unknown;
  } | null;

  const message =
    typeof payload?.error === "string"
      ? payload.error
      : `Request failed (${response.status})`;

  throw new Error(message);
}
