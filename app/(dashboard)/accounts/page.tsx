"use client";

import { AlertCircle, Landmark, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/data-table";
import { Skeleton } from "@/components/ui/skeleton";
import { useNewAccount } from "@/features/accounts/hooks/use-new-account";
import { useBulkDeleteAccounts } from "@/features/accounts/api/use-bulk-delete-accounts";
import { getUserAccounts } from "@/features/accounts/api/use-get-acounts";

import { columns } from "./columns";

const AccountsPage = () => {
  const newAccount = useNewAccount();
  const deleteAccounts = useBulkDeleteAccounts();
  const accountsQuery = getUserAccounts();
  const accounts = accountsQuery.data || [];

  return (
    <div className="w-full space-y-7 pb-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[28px] font-semibold tracking-tight text-foreground sm:text-3xl">Accounts</h1>
          <p className="mt-2 text-sm text-muted-foreground">Keep every account in one place.</p>
        </div>
        <Button onClick={newAccount.onOpen} className="h-10 rounded-xl px-4 shadow-sm">
          <Plus className="mr-2 size-4" aria-hidden="true" />
          Add account
        </Button>
      </div>

      <Card className="overflow-hidden rounded-2xl border-border bg-white shadow-sm">
        <CardHeader className="flex-row items-center justify-between gap-4 space-y-0 border-b border-border/70 px-5 py-5 sm:px-6">
          <div>
            <CardTitle className="text-base font-semibold tracking-tight">Your accounts</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">Manage the accounts you use to track your money.</p>
          </div>
          {!accountsQuery.isLoading && accountsQuery.data !== undefined && (
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-xs font-medium tabular-nums text-muted-foreground">{accounts.length}</span>
          )}
        </CardHeader>
        <CardContent className="p-5 sm:p-6">
          {accountsQuery.isError && accountsQuery.data !== undefined && (
            <div role="status" className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted px-4 py-3 text-xs text-muted-foreground">
              <span>Couldn’t refresh. Showing your last available accounts.</span>
              <Button size="sm" variant="ghost" disabled={accountsQuery.isFetching} onClick={() => void accountsQuery.refetch()} className="h-7 text-xs">Retry refresh</Button>
            </div>
          )}
          {accountsQuery.isLoading ? (
            <div role="status" aria-label="Loading accounts" className="space-y-5">
              <Skeleton className="h-10 w-full max-w-sm rounded-xl" />
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="flex items-center gap-4 border-b border-border/70 py-3 last:border-0">
                  <Skeleton className="size-9 rounded-lg" />
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="ml-auto size-6 rounded-md" />
                </div>
              ))}
              <span className="sr-only">Loading accounts…</span>
            </div>
          ) : accountsQuery.isError && accountsQuery.data === undefined ? (
            <div role="alert" className="flex flex-col items-center py-14 text-center">
              <AlertCircle className="mb-4 size-8 text-muted-foreground" aria-hidden="true" />
              <h2 className="font-semibold text-foreground">Unable to load accounts</h2>
              <p className="mt-2 text-sm text-muted-foreground">Your accounts could not be loaded. Please try again.</p>
              <Button variant="outline" className="mt-5 rounded-xl" onClick={() => accountsQuery.refetch()} disabled={accountsQuery.isFetching}>
                {accountsQuery.isFetching ? "Retrying…" : "Try again"}
              </Button>
            </div>
          ) : accounts.length === 0 ? (
            <div className="flex flex-col items-center py-14 text-center">
              <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                <Landmark className="size-6" aria-hidden="true" />
              </div>
              <h2 className="font-semibold text-foreground">No accounts yet</h2>
              <p className="mt-2 max-w-sm text-sm text-muted-foreground">Add an account to start organizing your transactions.</p>
              <Button variant="outline" className="mt-5 rounded-xl" onClick={newAccount.onOpen}>Add your first account</Button>
            </div>
          ) : (
            <DataTable
              columns={columns}
              data={accounts}
              filterKey="name"
              onDelete={(rows) => {
                const ids = rows.map((row) => row.original.id);
                deleteAccounts.mutate({ ids });
              }}
              disabled={deleteAccounts.isPending}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AccountsPage;
