"use client";

import { AlertCircle, Plus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useState } from "react";

import { transactions as transactionSchema } from "@/db/schema";
import { Button } from "@/components/ui/button";
import { AccountFilter } from "@/components/account-filter";
import { DateFilter } from "@/components/date-filter";
import { formatDateRange } from "@/lib/utils";
import { useBulkCreateTransactions } from "@/features/transactions/api/use-bulk-create-transactions";
import { useBulkDeleteTransactions } from "@/features/transactions/api/use-bulk-delete-transactions";
import { getUserTransactions } from "@/features/transactions/api/use-get-transactions";
import { useNewTransaction } from "@/features/transactions/hooks/use-new-transaction";
import { useSelectAccount } from "@/features/accounts/hooks/use-select-account";

import { columns } from "./columns";
import ImportCard from "./import-card";
import { SummaryTilesLoading, TransactionsSummary } from "./summary-tiles";
import {
  TransactionsTable,
  TransactionsTableSkeleton,
} from "./transactions-table";
import { UploadButton } from "./upload-button";

enum VARIANTS {
  LIST = "LIST",
  IMPORT = "IMPORT",
}

const INITIAL_IMPORT_RESULTS = {
  data: [],
  errors: [],
  meta: {},
};

const PageHeader = ({
  subtitle,
  actions,
}: {
  subtitle: string;
  actions: React.ReactNode;
}) => (
  <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
    <div>
      <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-primary">Your money, in detail</p>
      <h1 className="text-[30px] font-semibold leading-tight tracking-[-0.045em] text-foreground sm:text-[36px]">
        Transactions
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
    </div>
    {actions}
  </div>
);

const TransactionFilters = () => (
  <div className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
    <div className="flex min-w-0 items-center gap-3">
      <span className="hidden text-xs font-medium text-muted-foreground sm:inline">Showing</span>
      <AccountFilter />
    </div>
    <DateFilter />
  </div>
);

const TransactionsPage = () => {
  const params = useSearchParams();

  const [AccountDialog, confirm] = useSelectAccount();
  const [variant, setVariant] = useState<VARIANTS>(VARIANTS.LIST);

  const [importResults, setImportResults] = useState(INITIAL_IMPORT_RESULTS);

  const onUpload = (results: typeof INITIAL_IMPORT_RESULTS) => {
    setImportResults(results);
    setVariant(VARIANTS.IMPORT);
  };

  const onCancelImport = () => {
    setImportResults(INITIAL_IMPORT_RESULTS);
    setVariant(VARIANTS.LIST);
  };

  const newTransaction = useNewTransaction();
  const createTransactions = useBulkCreateTransactions();
  const deleteTransactions = useBulkDeleteTransactions();

  const transactionsQuery = getUserTransactions();

  const transactions = transactionsQuery.data || [];

  const isDisabled = deleteTransactions.isPending;

  const onSubmitImport = async (
    values: (typeof transactionSchema.$inferInsert)[]
  ) => {
    const accountId = await confirm();

    if (!accountId) {
      return toast.error("Please add an account to continue.");
    }

    const data = values.map((value) => ({
      ...value,
      accountId: accountId as string,
    }));

    createTransactions.mutate(data, {
      onSuccess: () => {
        onCancelImport();
      },
    });
  };

  const from = params.get("from") || undefined;
  const to = params.get("to") || undefined;
  const dateRange = formatDateRange({ from, to });
  const subtitle = transactionsQuery.isLoading || (transactionsQuery.isError && transactionsQuery.data === undefined)
    ? dateRange
    : `${transactions.length} ${transactions.length === 1 ? "transaction" : "transactions"} · ${dateRange}`;

  const headerActions = (
    <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:items-center [&>*]:flex-1 sm:[&>*]:flex-none">
      <UploadButton onUpload={onUpload} />
      <Button
        size="sm"
        onClick={newTransaction.onOpen}
        className="h-10 w-full rounded-xl bg-primary px-4 text-primary-foreground shadow-sm hover:bg-primary/90 sm:w-auto"
      >
        <Plus className="mr-2 size-4" />
        Add transaction
      </Button>
    </div>
  );

  if (transactionsQuery.isLoading) {
    return (
      <div className="w-full pb-8">
        <div className="flex flex-col gap-7">
          <PageHeader subtitle={dateRange} actions={headerActions} />
          <TransactionFilters />
          <SummaryTilesLoading />
          <TransactionsTableSkeleton />
        </div>
      </div>
    );
  }

  if (variant === VARIANTS.IMPORT) {
    return (
      <>
        <AccountDialog />
        <ImportCard
          data={importResults.data}
          onCancel={onCancelImport}
          onSubmit={onSubmitImport}
        />
      </>
    );
  }

  return (
    <div className="w-full pb-8">
      <div className="flex flex-col gap-7">
        <PageHeader subtitle={subtitle} actions={headerActions} />
        <TransactionFilters />
        {transactionsQuery.isError && transactionsQuery.data !== undefined && (
          <div role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-white px-4 py-3 text-xs text-muted-foreground">
            <span>Couldn’t refresh. Showing your last available transactions.</span>
            <Button size="sm" variant="ghost" disabled={transactionsQuery.isFetching} onClick={() => void transactionsQuery.refetch()} className="h-7 text-xs">Retry refresh</Button>
          </div>
        )}
        {transactionsQuery.isError && transactionsQuery.data === undefined ? (
          <div role="alert" className="flex flex-col items-center rounded-2xl border border-border bg-white px-6 py-16 text-center shadow-sm">
            <AlertCircle className="mb-4 size-8 text-muted-foreground" aria-hidden="true" />
            <h2 className="font-semibold text-foreground">Unable to load transactions</h2>
            <p className="mt-2 text-sm text-muted-foreground">Your transactions could not be loaded. Please try again.</p>
            <Button variant="outline" className="mt-5 rounded-xl" onClick={() => transactionsQuery.refetch()} disabled={transactionsQuery.isFetching}>
              {transactionsQuery.isFetching ? "Retrying…" : "Try again"}
            </Button>
          </div>
        ) : (
          <>
            <TransactionsSummary transactions={transactions} />
            <TransactionsTable
              columns={columns}
              data={transactions}
              filterKey="payee"
              onDelete={(row) => {
                const ids = row.map((r) => r.original.id);
                deleteTransactions.mutate({ ids });
              }}
              disabled={isDisabled}
              onAddNew={newTransaction.onOpen}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default TransactionsPage;
