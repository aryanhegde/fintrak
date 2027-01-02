"use client";

import { format, parseISO } from "date-fns";
import Link from "next/link";
import {
  CalendarClock,
  ChevronRight,
  CalendarDays,
  Gauge,
  Wallet,
} from "lucide-react";
import { getUserSummary } from "@/features/summary/api/use-get-summary";
import { useGetBillSchedules } from "@/features/bill-schedules/api/hooks";
import { formatCurrency } from "@/lib/utils";

export function OverviewDetails() {
  const { data, trend, today, from, to, accountId } = getUserSummary();
  const bills = useGetBillSchedules();
  if (!data) return null;
  const current = from <= today && today <= to;
  const day = current ? today : to;
  const matches = (id: string, date: Date) => {
    const key = format(date, "yyyy-MM-dd");
    return (!accountId || accountId === id) && from <= key && key <= to;
  };
  const drafts =
    bills.data?.drafts.filter((d) => matches(d.accountId, d.occurrenceDate)) ??
    [];
  const next = bills.data?.schedules
    .filter((s) => !s.pausedAt && matches(s.accountId, s.nextDueDate))
    .sort((a, b) => +a.nextDueDate - +b.nextDueDate)[0];
  const billLabel = bills.isLoading
    ? "Loading…"
    : bills.isError
      ? "View bills"
      : drafts.length
        ? drafts.length + " to review"
        : next
          ? formatCurrency(next.amount / 1000) +
            " · " +
            format(next.nextDueDate, "d MMM")
          : "None due";
  const total = data.methods.reduce((n, m) => n + m.value, 0);
  const stats = [
    {
      title: current
        ? "Spent today"
        : "Spent on " + format(parseISO(day), "d MMM"),
      value: formatCurrency(
        data.days.find((d) => d.date === day)?.expenses ?? 0
      ),
      Icon: CalendarDays,
    },
    {
      title: "Daily average",
      value: formatCurrency(trend.average),
      Icon: Gauge,
    },
  ];
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-5 p-5 sm:px-8 md:grid-cols-[1fr_1fr_1.2fr_1.4fr] lg:px-10">
      {stats.map(({ title, value, Icon }) => (
        <div key={title}>
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <Icon className="size-4" />
            {title}
          </p>
          <p className="mt-1.5 break-words font-semibold tracking-tight tabular-nums">
            {value}
          </p>
        </div>
      ))}
      <Link href="/bills" className="group">
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <CalendarClock className="size-4" />
          {drafts.length ? "Bill drafts" : "Next bill"}
          <ChevronRight className="size-3.5" />
        </p>
        <p className="mt-1.5 break-words font-semibold tracking-tight group-hover:text-primary">
          {billLabel}
        </p>
      </Link>
      <div>
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Wallet className="size-4" />
          Payment split
        </p>
        <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-sm font-semibold">
          {total
            ? data.methods.map((m) => (
                <span key={m.name} className="flex flex-col">
                  {m.name} {Math.round((m.value / total) * 100)}%
                  <span className="text-xs font-normal tabular-nums text-muted-foreground">
                    {formatCurrency(m.value / 1000)}
                  </span>
                </span>
              ))
            : "No spending"}
        </div>
      </div>
    </div>
  );
}
