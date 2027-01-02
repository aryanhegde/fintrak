"use client";

import { format } from "date-fns";
import {
  CalendarClock,
  MoreHorizontal,
  Pause,
  Pencil,
  Play,
  Trash2,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

export function BillScheduleList({
  schedules,
  accountNames,
  disabled,
  onEdit,
  onPause,
  onResume,
  onArchive,
}: Props) {
  if (schedules.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border px-5 py-10 text-center">
        <CalendarClock
          className="mx-auto size-7 text-muted-foreground"
          aria-hidden="true"
        />
        <p className="mt-3 text-sm font-medium">No bill schedules yet</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Add a schedule and Fintrak will prepare a draft when it is due.
        </p>
      </div>
    );
  }

  const columns =
    "grid grid-cols-[minmax(0,1fr)_auto_2.5rem] items-center gap-2 px-3 sm:gap-4 sm:px-6 md:grid-cols-[minmax(0,2fr)_1fr_1.2fr_1fr_2.5rem]";
  return (
    <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
      <div
        aria-hidden="true"
        className={
          columns +
          " hidden border-b bg-muted/40 py-3 text-xs font-medium text-muted-foreground md:grid"
        }
      >
        <span>Bill</span>
        <span>Repeats</span>
        <span>Next due</span>
        <span className="text-right">Amount</span>
      </div>
      <ul className="divide-y">
        {schedules.map((schedule) => {
          const { id, payee, pausedAt, nextDueDate, cadence } = schedule;
          const interval =
            cadence === "biweekly"
              ? "Every two weeks"
              : cadence[0].toUpperCase() + cadence.slice(1);
          const date = pausedAt ? "Paused" : format(nextDueDate, "d MMM yyyy");
          return (
            <li key={id} className={columns + " py-4 text-sm sm:py-5"}>
              <button
                type="button"
                className="flex min-w-0 items-center gap-3 rounded-lg text-left hover:text-primary"
                disabled={disabled}
                onClick={() => onEdit(schedule)}
                aria-label={"Edit " + payee + " schedule"}
                aria-describedby={"bill-meta-" + id}
              >
                <span className="sr-only" id={"bill-meta-" + id}>
                  {[accountNames[schedule.accountId], interval, date]
                    .filter(Boolean)
                    .join(", ")}
                </span>
                <span
                  aria-hidden="true"
                  className="hidden size-11 shrink-0 place-items-center rounded-xl bg-accent text-lg font-semibold uppercase text-primary sm:grid"
                >
                  {pausedAt ? (
                    <Pause className="size-4" />
                  ) : (
                    Array.from(payee.trim())[0]
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{payee}</span>
                  <span className="mt-1 block truncate text-xs text-muted-foreground">
                    {accountNames[schedule.accountId]}
                  </span>
                  <span className="mt-1 block text-xs text-muted-foreground md:hidden">
                    {interval} · {date}
                  </span>
                </span>
              </button>
              <span className="hidden text-muted-foreground md:block">
                {interval}
              </span>
              <span className="hidden md:block">{date}</span>
              <span className="text-right font-semibold tabular-nums">
                {formatCurrency(schedule.amount / 1000)}
              </span>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="rounded-xl text-muted-foreground"
                    disabled={disabled}
                    aria-label={"Manage " + payee + " schedule"}
                  >
                    <MoreHorizontal className="size-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-44 rounded-xl p-1.5 [&>[role=menuitem]]:gap-2 [&>[role=menuitem]]:rounded-lg [&>[role=menuitem]]:py-2"
                >
                  <DropdownMenuItem onSelect={() => onEdit(schedule)}>
                    <Pencil className="size-4" />
                    Edit bill
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() => (pausedAt ? onResume(id) : onPause(id))}
                  >
                    {pausedAt ? (
                      <>
                        <Play className="size-4" />
                        Resume
                      </>
                    ) : (
                      <>
                        <Pause className="size-4" />
                        Pause
                      </>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-destructive focus:bg-red-50"
                    onSelect={() => onArchive(id)}
                  >
                    <Trash2 className="size-4" />
                    Delete bill
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
