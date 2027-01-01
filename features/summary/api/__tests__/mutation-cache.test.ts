import { QueryClient, useMutation } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useCreateTransaction } from "@/features/transactions/api/use-create-transaction";
import { useEditTransaction } from "@/features/transactions/api/use-edit-transaction";
import { useDeleteTransaction } from "@/features/transactions/api/use-delete-transaction";
import { useBulkCreateTransactions } from "@/features/transactions/api/use-bulk-create-transactions";
import { useBulkDeleteTransactions } from "@/features/transactions/api/use-bulk-delete-transactions";
import { useEditCategory } from "@/features/categories/api/use-edit-category";
import { useDeleteCategory } from "@/features/categories/api/use-delete-category";
import { useBulkDeleteCategories } from "@/features/categories/api/use-bulk-delete-categories";
import { useDeleteAccount } from "@/features/accounts/api/use-delete-account";
import { useBulkDeleteAccounts } from "@/features/accounts/api/use-bulk-delete-accounts";

const state = vi.hoisted(() => ({ client: undefined as QueryClient | undefined }));

vi.mock("@tanstack/react-query", async (importOriginal) => ({
  ...await importOriginal<typeof import("@tanstack/react-query")>(),
  useMutation: vi.fn(),
  useQueryClient: () => state.client,
}));
vi.mock("@/lib/hono", () => ({ client: {} }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

describe("financial mutation cache freshness", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    state.client = new QueryClient();
  });

  it.each([
    ["create transaction", useCreateTransaction],
    ["edit transaction", () => useEditTransaction("transaction-a")],
    ["delete transaction", () => useDeleteTransaction("transaction-a")],
    ["bulk create transactions", useBulkCreateTransactions],
    ["bulk delete transactions", useBulkDeleteTransactions],
    ["edit category", () => useEditCategory("category-a")],
    ["delete category", () => useDeleteCategory("category-a")],
    ["bulk delete categories", useBulkDeleteCategories],
    ["delete account", () => useDeleteAccount("account-a")],
    ["bulk delete accounts", useBulkDeleteAccounts],
  ] as const)("refreshes all affected financial views after %s", (_name, hook) => {
    const keys = ["summary", "insights", "transactions"].flatMap((key) => [
      [key, { from: "2026-08-01", to: "2026-08-31" }],
      [key, { from: "2026-07-01", to: "2026-07-31" }],
    ]);
    keys.forEach((key) => state.client!.setQueryData(key, { cached: true }));

    hook();
    const options = vi.mocked(useMutation).mock.lastCall![0] as { onSuccess: () => void };
    options.onSuccess();

    for (const key of keys) {
      expect(state.client!.getQueryState(key)?.isInvalidated, JSON.stringify(key)).toBe(true);
    }
    state.client!.clear();
  });
});
