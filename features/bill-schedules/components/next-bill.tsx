import {
  addDays,
  differenceInCalendarDays,
  format,
  isSameDay,
  startOfWeek,
} from "date-fns";
import { CalendarDays } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import type { BillSchedule } from "../types";

export function NextBill({
  schedules,
  today = new Date(),
}: {
  schedules: BillSchedule[];
  today?: Date;
}) {
  const active = schedules
    .filter((s) => !s.pausedAt)
    .sort((a, b) => +a.nextDueDate - +b.nextDueDate);
  if (!active.length) return null;

  const due = active[0].nextDueDate;
  const bills = active.filter((s) => isSameDay(s.nextDueDate, due));
  const days = differenceInCalendarDays(due, today);
  const monday = startOfWeek(due, { weekStartsOn: 1 });
  return (
    <section
      aria-label="Next due date"
      className="grid items-center gap-6 rounded-3xl bg-gradient-to-br from-[#123e33] to-[#206b50] p-5 text-white shadow-sm sm:p-8 md:grid-cols-2 lg:px-10 lg:py-9"
    >
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-emerald-50">
          <h2>Next due</h2>
          <span className="rounded-full bg-white/15 px-2.5 py-1 text-xs font-semibold">
            {days < 0
              ? "Past due"
              : days === 0
                ? "Today"
                : days === 1
                  ? "Tomorrow"
                  : "In " + days + " days"}
          </span>
        </div>
        <p className="my-3 break-words text-3xl font-semibold tracking-tight sm:text-4xl lg:text-[42px] lg:leading-tight">
          {formatCurrency(bills.reduce((sum, s) => sum + s.amount, 0) / 1000)}
        </p>
        <p className="flex flex-wrap items-baseline gap-x-2 text-sm text-emerald-50">
          <span className="min-w-0 break-words font-semibold text-white">
            {bills.length === 1 ? bills[0].payee : bills.length + " bills"}
          </span>
          <span aria-hidden="true">·</span>
          <time dateTime={format(due, "yyyy-MM-dd")}>
            {format(due, "EEE, d MMM yyyy")}
          </time>
        </p>
      </div>
      <div
        aria-hidden="true"
        className="w-full max-w-lg justify-self-end border-t border-white/15 pt-4 md:border-l md:border-t-0 md:pl-6 md:pt-0 lg:pl-10"
      >
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
          <CalendarDays className="size-4" />
          {format(monday, "d MMM")} – {format(addDays(monday, 6), "d MMM yyyy")}
        </div>
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {Array.from({ length: 7 }, (_, i) => {
            const date = addDays(monday, i);
            const next = isSameDay(date, due);
            const scheduled = active.some((s) =>
              isSameDay(s.nextDueDate, date)
            );
            return (
              <div
                key={i}
                className={
                  "flex flex-col items-center gap-1 rounded-xl py-2 sm:py-3 " +
                  (next ? "bg-[#cef4dc] text-[#113f32]" : "bg-white/[0.07]")
                }
              >
                <span className="text-[11px] font-medium opacity-80">
                  {format(date, "EEE")}
                </span>
                <span className="font-semibold tabular-nums">
                  {format(date, "d")}
                </span>
                <span
                  className={
                    "size-1.5 rounded-full " + (scheduled ? "bg-current" : "")
                  }
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
