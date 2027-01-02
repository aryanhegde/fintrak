"use client";

import { format } from "date-fns";
import { CalendarClock, Pause, Pencil, Play, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import type { BillSchedule } from "../types";

type Props = {
  schedules: BillSchedule[];
  accountNames: Record<string, string>;
  disabled?: boolean;
  onEdit: (schedule: BillSchedule) => void;
  onPause: (id: string) => void;
  onResume: (id: string) => void;
  onArchive: (id: string) => void;
};

export function BillScheduleList({ schedules, accountNames, disabled, onEdit, onPause, onResume, onArchive }: Props) {
  if (schedules.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border px-5 py-10 text-center">
        <CalendarClock className="mx-auto size-7 text-muted-foreground" aria-hidden="true" />
        <p className="mt-3 text-sm font-medium">No bill schedules yet</p>
        <p className="mt-1 text-xs text-muted-foreground">Add a schedule and Fintrak will prepare a draft when it is due.</p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-border/70">
      {schedules.map((schedule) => (
        <li key={schedule.id} className="flex flex-wrap items-center gap-3 py-4 first:pt-0 last:pb-0">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary" aria-hidden="true">
            <CalendarClock className="size-5" strokeWidth={1.7} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{schedule.payee}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {schedule.pausedAt ? "Paused" : `Next ${format(schedule.nextDueDate, "MMM d, yyyy")}`}
              {accountNames[schedule.accountId] ? ` · ${accountNames[schedule.accountId]}` : ""}
              {` · ${schedule.cadence === "biweekly" ? "Every two weeks" : schedule.cadence}`}
            </p>
          </div>
          <p className="text-sm font-semibold tabular-nums">{formatCurrency(schedule.amount / 1000)}</p>
          <div className="flex w-full items-center justify-end gap-1 sm:w-auto">
            <Button size="sm" variant="ghost" disabled={disabled} onClick={() => onEdit(schedule)} aria-label={`Edit ${schedule.payee} schedule`}>
              <Pencil className="size-4" aria-hidden="true" />
            </Button>
            {schedule.pausedAt ? (
              <Button size="sm" variant="ghost" disabled={disabled} onClick={() => onResume(schedule.id)} aria-label={`Resume ${schedule.payee} schedule`}>
                <Play className="size-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button size="sm" variant="ghost" disabled={disabled} onClick={() => onPause(schedule.id)} aria-label={`Pause ${schedule.payee} schedule`}>
                <Pause className="size-4" aria-hidden="true" />
              </Button>
            )}
            <Button size="sm" variant="ghost" disabled={disabled} onClick={() => onArchive(schedule.id)} aria-label={`Delete ${schedule.payee} schedule`}>
              <Trash2 className="size-4" aria-hidden="true" />
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
