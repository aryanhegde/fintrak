"use client";

import { useState } from "react";
import { format, getISODay, parseISO } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getUserSummary } from "@/features/summary/api/use-get-summary";
import { formatCurrency } from "@/lib/utils";
import { Button } from "./ui/button";

type Day = { date: string; expenses: number };
const shades = [
  "bg-[#f2f5f1]",
  "bg-[#d6eddf]",
  "bg-[#99d2b4]",
  "bg-[#398260] text-white",
  "bg-[#15543e] text-white",
];

export function SpendingCalendar() {
  const { data, from, to, today, accountId } = getUserSummary();
  if (!data?.days.length) return null;
  return (
    <CalendarGrid
      key={[from, to, accountId, today].join("/")}
      days={data.days}
      today={today}
    />
  );
}

export function CalendarGrid({ days, today }: { days: Day[]; today: string }) {
  const months = Array.from(new Set(days.map((d) => d.date.slice(0, 7))));
  const [index, setIndex] = useState(
    Math.max(0, months.indexOf(today.slice(0, 7)))
  );
  const [selected, select] = useState("");
  const month = days.filter((d) => d.date.startsWith(months[index]));
  const elapsed = month.filter((d) => d.date <= today);
  const peak = elapsed.reduce<Day | undefined>(
    (best, d) => (d.expenses > (best?.expenses ?? 0) ? d : best),
    undefined
  );
  const active =
    elapsed.find((d) => d.date === selected) ??
    peak ??
    elapsed[elapsed.length - 1];
  const offset = getISODay(parseISO(month[0].date)) - 1;
  const noSpend = elapsed.filter((d) => !d.expenses).length;
  return (
    <section className="grid items-center gap-6 rounded-2xl border bg-white p-5 shadow-sm sm:p-6 md:grid-cols-[1fr_1.6fr] lg:gap-12 lg:px-9">
      <div className="min-w-0">
        <h2 className="font-semibold tracking-tight">Spending calendar</h2>
        <div
          className="mt-4 rounded-2xl bg-accent/60 p-4 sm:p-5"
          aria-live="polite"
        >
          {active ? (
            <>
              <p className="text-xs font-medium text-primary">
                {active === peak ? "Highest spend" : "Daily spend"} ·{" "}
                {format(parseISO(active.date), "EEE, d MMM")}
              </p>
              <p className="mt-1 break-words text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
                {formatCurrency(active.expenses)}
              </p>
            </>
          ) : (
            <p className="text-sm">This period hasn’t started.</p>
          )}
        </div>
        {!!elapsed.length && (
          <p className="mt-3 text-xs text-muted-foreground">
            {noSpend} of {elapsed.length}{" "}
            {elapsed.length === 1 ? "day" : "days"} with no recorded spending
          </p>
        )}
      </div>
      <div className="min-w-0">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 text-sm font-semibold">
            {months.length > 1 && (
              <Button
                size="icon"
                variant="ghost"
                className="size-8"
                aria-label="Earlier calendar month"
                disabled={!index}
                onClick={() => setIndex(index - 1)}
              >
                <ChevronLeft className="size-4" />
              </Button>
            )}
            {format(parseISO(month[0].date), "MMM yyyy")}
            {months.length > 1 && (
              <Button
                size="icon"
                variant="ghost"
                className="size-8"
                aria-label="Later calendar month"
                disabled={index === months.length - 1}
                onClick={() => setIndex(index + 1)}
              >
                <ChevronRight className="size-4" />
              </Button>
            )}
          </div>
          <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
            Less{" "}
            {shades.map((s) => (
              <span key={s} className={"size-2.5 rounded-sm " + s} />
            ))}{" "}
            More
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <span key={d} className="pb-1 text-muted-foreground">
              {d}
            </span>
          ))}
          {month.map((day, i) => {
            const future = day.date > today;
            const shade =
              day.expenses && peak
                ? Math.ceil((day.expenses / peak.expenses) * 4)
                : 0;
            return (
              <button
                key={day.date}
                type="button"
                disabled={future}
                aria-pressed={active === day}
                aria-label={
                  format(parseISO(day.date), "d MMM yyyy") +
                  (future ? "" : ", " + formatCurrency(day.expenses))
                }
                onClick={() => select(day.date)}
                style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
                className={
                  "h-9 rounded-lg font-medium tabular-nums aria-pressed:ring-2 aria-pressed:ring-primary aria-pressed:ring-offset-1 enabled:hover:ring-2 enabled:hover:ring-primary/50 " +
                  (future
                    ? "border border-dashed text-muted-foreground/60"
                    : shades[shade])
                }
              >
                {Number(day.date.slice(-2))}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
