"use client";

import { useState } from "react";
import { AlertCircle, CircleCheck, Plus, RefreshCw } from "lucide-react";

import Link from "next/link";
import { BillWelcome } from "@/features/bill-schedules/components/bill-welcome";
import { formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { NextBill } from "@/features/bill-schedules/components/next-bill";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useConfirm } from "@/hooks/use-confirm";
import { getUserAccounts } from "@/features/accounts/api/use-get-acounts";
import { getUserCategories } from "@/features/categories/api/use-get-categories";
import {
  useBillOccurrenceAction,
  useBillScheduleAction,
  useCreateBillSchedule,
  useEditBillSchedule,
  useGetBillSchedules,
} from "@/features/bill-schedules/api/hooks";
import { BillDraftCard } from "@/features/bill-schedules/components/bill-draft-card";
import { BillScheduleForm } from "@/features/bill-schedules/components/bill-schedule-form";
import { BillScheduleList } from "@/features/bill-schedules/components/bill-schedule-list";
import type {
  BillSchedule,
  BillScheduleValues,
} from "@/features/bill-schedules/types";

export default function BillsPage() {
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<BillSchedule | undefined>();
  const schedulesQuery = useGetBillSchedules();
  const accountsQuery = getUserAccounts();
  const categoriesQuery = getUserCategories();
  const createSchedule = useCreateBillSchedule();
  const editSchedule = useEditBillSchedule(editing?.id ?? "");
  const scheduleActions = useBillScheduleAction();
  const occurrenceActions = useBillOccurrenceAction();
  const [ConfirmDeleteDialog, confirmDelete] = useConfirm(
    "Delete bill schedule?",
    "Future drafts will no longer be created. Existing drafts will stay available."
  );

  const accounts = accountsQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];
  const accountOptions = accounts.map((account) => ({
    label: account.name,
    value: account.id,
  }));
  const categoryOptions = categories.map((category) => ({
    label: category.name,
    value: category.id,
  }));
  const accountNames = Object.fromEntries(
    accounts.map((account) => [account.id, account.name])
  );
  const schedules = [...(schedulesQuery.data?.schedules ?? [])].sort(
    (a, b) =>
      Number(!!a.pausedAt) - Number(!!b.pausedAt) ||
      a.nextDueDate.getTime() - b.nextDueDate.getTime()
  );
  const drafts = [...(schedulesQuery.data?.drafts ?? [])].sort(
    (a, b) => a.occurrenceDate.getTime() - b.occurrenceDate.getTime()
  );
  const populated = !!(schedules.length || drafts.length);
  const ready =
    !!schedulesQuery.data &&
    !accountsQuery.isError &&
    !categoriesQuery.isError &&
    accounts.length > 0;
  const activeCount = schedules.filter((s) => !s.pausedAt).length;

  const isSavingSchedule = createSchedule.isPending || editSchedule.isPending;
  const isMutatingSchedule =
    scheduleActions.pause.isPending ||
    scheduleActions.resume.isPending ||
    scheduleActions.archive.isPending;
  const isSavingDraft =
    occurrenceActions.save.isPending || occurrenceActions.skip.isPending;

  const openNew = () => {
    setEditing(undefined);
    setFormOpen(true);
  };
  const openEdit = (schedule: BillSchedule) => {
    setEditing(schedule);
    setFormOpen(true);
  };
  const closeForm = () => {
    setFormOpen(false);
    setEditing(undefined);
  };
  const submitSchedule = (values: BillScheduleValues) => {
    if (editing) {
      editSchedule.mutate(values, { onSuccess: closeForm });
    } else {
      createSchedule.mutate(values, { onSuccess: closeForm });
    }
  };
  const archiveSchedule = async (id: string) => {
    const confirmed = await confirmDelete();
    if (confirmed) scheduleActions.archive.mutate(id);
  };

  return (
    <div className="w-full space-y-7 pb-8">
      <ConfirmDeleteDialog />
      <header className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[32px] font-semibold leading-tight tracking-[-0.045em] sm:text-4xl">
            Bills
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Keep track of recurring expenses and due dates.
          </p>
        </div>
        {populated && ready && (
          <Button
            onClick={openNew}
            className="h-11 gap-2 rounded-xl px-4 shadow-sm"
          >
            <Plus className="size-4" aria-hidden="true" /> Add bill
          </Button>
        )}
      </header>

      {schedulesQuery.isError && schedulesQuery.data !== undefined && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-white px-4 py-3 text-xs text-muted-foreground"
        >
          <span>Couldn’t refresh bills. Showing your last available data.</span>
          <Button
            size="sm"
            variant="ghost"
            disabled={schedulesQuery.isFetching}
            onClick={() => void schedulesQuery.refetch()}
            className="h-7 text-xs"
          >
            Retry
          </Button>
        </div>
      )}

      {schedulesQuery.isLoading ||
      accountsQuery.isLoading ||
      categoriesQuery.isLoading ? (
        <div role="status" aria-label="Loading bills" className="space-y-5">
          <Skeleton className="h-52 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      ) : schedulesQuery.isError && schedulesQuery.data === undefined ? (
        <div
          role="alert"
          className="flex flex-col items-center rounded-2xl border border-border bg-white px-6 py-14 text-center"
        >
          <AlertCircle
            className="mb-4 size-8 text-muted-foreground"
            aria-hidden="true"
          />
          <h2 className="font-semibold">Unable to load bills</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Your schedules and drafts could not be loaded.
          </p>
          <Button
            variant="outline"
            className="mt-5"
            onClick={() => void schedulesQuery.refetch()}
            disabled={schedulesQuery.isFetching}
          >
            <RefreshCw className="mr-2 size-4" aria-hidden="true" /> Try again
          </Button>
        </div>
      ) : accountsQuery.isError || categoriesQuery.isError ? (
        <div
          role="alert"
          className="rounded-xl border border-border bg-white p-5 text-sm text-muted-foreground"
        >
          Unable to load accounts or categories.
          <Button
            variant="outline"
            className="ml-3"
            onClick={() => {
              void accountsQuery.refetch();
              void categoriesQuery.refetch();
            }}
          >
            Retry
          </Button>
        </div>
      ) : !accounts.length ? (
        <div className="space-y-4 rounded-2xl border bg-white p-8">
          <h2 className="text-lg font-semibold">
            Add an account for your bills
          </h2>
          <p className="text-sm text-muted-foreground">
            Choose where Fintrak should record expenses when you approve a bill.
          </p>
          <Button asChild>
            <Link href="/accounts">Set up an account</Link>
          </Button>
        </div>
      ) : !populated ? (
        <BillWelcome onAdd={openNew} />
      ) : (
        <>
          {drafts.length > 0 && (
            <section className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50/60 p-4 sm:p-5">
              <div className="flex flex-wrap justify-between gap-2 font-semibold">
                <h2>Drafts to review ({drafts.length})</h2>
                <span>
                  {formatCurrency(
                    drafts.reduce((n, d) => n + d.amount, 0) / 1000
                  )}
                </span>
              </div>
              {drafts.map((draft) => (
                <BillDraftCard
                  key={draft.id}
                  draft={draft}
                  accounts={accountOptions}
                  categories={categoryOptions}
                  disabled={isSavingDraft}
                  onSave={(values) =>
                    occurrenceActions.save.mutate({ id: draft.id, values })
                  }
                  onSkip={() => occurrenceActions.skip.mutate(draft.id)}
                />
              ))}
            </section>
          )}
          <NextBill schedules={schedules} />
          {schedules.length > 0 && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-baseline gap-3">
                  <h2 className="text-xl font-semibold tracking-tight">
                    Your bills
                  </h2>
                  <span className="text-sm text-muted-foreground">
                    {activeCount} active
                    {activeCount < schedules.length &&
                      " · " + (schedules.length - activeCount) + " paused"}
                  </span>
                </div>
                {!drafts.length && (
                  <span className="flex items-center gap-1.5 text-xs font-medium text-primary">
                    <CircleCheck className="size-4" aria-hidden="true" />
                    No drafts to review
                  </span>
                )}
              </div>
              <BillScheduleList
                schedules={schedules}
                accountNames={accountNames}
                disabled={isMutatingSchedule}
                onEdit={openEdit}
                onPause={(id) => scheduleActions.pause.mutate(id)}
                onResume={(id) => scheduleActions.resume.mutate(id)}
                onArchive={(id) => void archiveSchedule(id)}
              />
            </section>
          )}
        </>
      )}

      <Dialog open={formOpen} onOpenChange={(open) => !open && closeForm()}>
        <DialogContent className="max-h-[92dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-2xl bg-white p-5 sm:max-w-lg sm:rounded-2xl sm:p-7">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit bill schedule" : "Add a bill"}
            </DialogTitle>
            <DialogDescription>
              You’ll review each expense before it’s recorded.
            </DialogDescription>
          </DialogHeader>
          <BillScheduleForm
            key={editing?.id ?? "new"}
            schedule={editing}
            accounts={accountOptions}
            categories={categoryOptions}
            disabled={isSavingSchedule}
            onSubmit={submitSchedule}
            onCancel={closeForm}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
