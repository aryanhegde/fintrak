"use client";

import { useState } from "react";
import { AlertCircle, CalendarClock, Plus, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
import type { BillSchedule, BillScheduleValues } from "@/features/bill-schedules/types";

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
  const accountOptions = accounts.map((account) => ({ label: account.name, value: account.id }));
  const categoryOptions = categories.map((category) => ({ label: category.name, value: category.id }));
  const accountNames = Object.fromEntries(accounts.map((account) => [account.id, account.name]));
  const schedules = schedulesQuery.data?.schedules ?? [];
  const drafts = schedulesQuery.data?.drafts ?? [];
  const isSavingSchedule = createSchedule.isPending || editSchedule.isPending;
  const isMutatingSchedule = scheduleActions.pause.isPending || scheduleActions.resume.isPending || scheduleActions.archive.isPending;
  const isSavingDraft = occurrenceActions.save.isPending || occurrenceActions.skip.isPending;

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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-primary">Stay ahead of due dates</p>
          <h1 className="text-[30px] font-semibold leading-tight tracking-[-0.045em] sm:text-[36px]">Bills</h1>
          <p className="mt-2 text-sm text-muted-foreground">Schedule bills and review a transaction draft when each one is due.</p>
        </div>
        <Button onClick={openNew} className="h-10 rounded-xl px-4 shadow-sm">
          <Plus className="mr-2 size-4" aria-hidden="true" /> Add schedule
        </Button>
      </div>

      {schedulesQuery.isError && schedulesQuery.data !== undefined && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-white px-4 py-3 text-xs text-muted-foreground">
          <span>Couldn’t refresh bills. Showing your last available data.</span>
          <Button size="sm" variant="ghost" disabled={schedulesQuery.isFetching} onClick={() => void schedulesQuery.refetch()} className="h-7 text-xs">Retry</Button>
        </div>
      )}

      {schedulesQuery.isLoading || accountsQuery.isLoading || categoriesQuery.isLoading ? (
        <div role="status" aria-label="Loading bills" className="space-y-5">
          <Skeleton className="h-52 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      ) : schedulesQuery.isError && schedulesQuery.data === undefined ? (
        <div role="alert" className="flex flex-col items-center rounded-2xl border border-border bg-white px-6 py-14 text-center">
          <AlertCircle className="mb-4 size-8 text-muted-foreground" aria-hidden="true" />
          <h2 className="font-semibold">Unable to load bills</h2>
          <p className="mt-2 text-sm text-muted-foreground">Your schedules and drafts could not be loaded.</p>
          <Button variant="outline" className="mt-5" onClick={() => void schedulesQuery.refetch()} disabled={schedulesQuery.isFetching}>
            <RefreshCw className="mr-2 size-4" aria-hidden="true" /> Try again
          </Button>
        </div>
      ) : accountsQuery.isError || categoriesQuery.isError ? (
        <div role="alert" className="rounded-xl border border-border bg-white p-5 text-sm text-muted-foreground">
          Accounts or categories could not be loaded. Retry those pages, then return to manage bill schedules.
        </div>
      ) : (
        <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
          <Card className="rounded-2xl border-border bg-white shadow-sm">
            <CardHeader className="border-b border-border/70 px-5 py-5 sm:px-6">
              <CardTitle className="text-base">Your schedules</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">Paused schedules stay here and can be resumed anytime.</p>
            </CardHeader>
            <CardContent className="p-5 sm:p-6">
              <BillScheduleList
                schedules={schedules}
                accountNames={accountNames}
                disabled={isMutatingSchedule}
                onEdit={openEdit}
                onPause={(id) => scheduleActions.pause.mutate(id)}
                onResume={(id) => scheduleActions.resume.mutate(id)}
                onArchive={(id) => void archiveSchedule(id)}
              />
            </CardContent>
          </Card>
          <Card className="rounded-2xl border-border bg-white shadow-sm">
            <CardHeader className="border-b border-border/70 px-5 py-5 sm:px-6">
              <CardTitle className="text-base">Drafts to review</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">Saving a draft adds it to your transactions. Skipping does not.</p>
            </CardHeader>
            <CardContent className="space-y-3 p-5 sm:p-6">
              {drafts.length === 0 ? (
                <div className="py-8 text-center">
                  <CalendarClock className="mx-auto size-7 text-muted-foreground" aria-hidden="true" />
                  <p className="mt-3 text-sm font-medium">No drafts need review</p>
                  <p className="mt-1 text-xs text-muted-foreground">Due bills will appear here as drafts.</p>
                </div>
              ) : drafts.map((draft) => (
                <BillDraftCard
                  key={draft.id}
                  draft={draft}
                  accounts={accountOptions}
                  categories={categoryOptions}
                  disabled={isSavingDraft}
                  onSave={(values) => occurrenceActions.save.mutate({ id: draft.id, values })}
                  onSkip={() => occurrenceActions.skip.mutate(draft.id)}
                />
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      <Dialog open={formOpen} onOpenChange={(open) => !open && closeForm()}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit bill schedule" : "New bill schedule"}</DialogTitle>
            <DialogDescription>Fintrak prepares a draft when the due date arrives. You review it before saving.</DialogDescription>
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
