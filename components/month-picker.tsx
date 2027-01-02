"use client";

import { useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import qs from "query-string";

import {
  currentMonth,
  monthLabel,
  monthRange,
  nextMonth,
  prevMonth,
} from "@/lib/month";
import {
  effectiveMonthRange,
  shouldCanonicalizeMonthRange,
} from "@/lib/query-range";
import { Button } from "@/components/ui/button";
import { DateFilter } from "./date-filter";

export const MonthPicker = () => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const now = new Date();
  const thisMonth = currentMonth(now);

  const from = params.get("from");
  const to = params.get("to");
  const effectiveRange = effectiveMonthRange({ from, to }, now);
  // Selected month is derived from the effective from date (yyyy-MM-dd → yyyy-MM).
  const month = effectiveRange.from.slice(0, 7);

  const pushMonth = (target: string) => {
    const range = monthRange(target);
    const url = qs.stringifyUrl(
      {
        url: pathname,
        query: {
          ...Object.fromEntries(params.entries()),
          from: range.from,
          to: range.to,
        },
      },
      { skipEmptyString: true, skipNull: true }
    );
    router.push(url, { scroll: false });
  };

  useEffect(() => {
    if (shouldCanonicalizeMonthRange({ from, to })) {
      const range = monthRange(month);
      const url = qs.stringifyUrl(
        {
          url: pathname,
          query: {
            ...Object.fromEntries(params.entries()),
            from: range.from,
            to: range.to,
          },
        },
        { skipEmptyString: true, skipNull: true }
      );
      window.history.replaceState(null, "", url);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to, month]);

  const atCurrentMonth = month >= thisMonth;

  return (
    <div className="flex w-full items-center gap-1 rounded-xl border border-border bg-white p-1 shadow-sm shadow-black/[0.02] sm:w-auto">
      <Button
        variant="ghost"
        size="icon"
        className="size-8 shrink-0 rounded-lg text-muted-foreground"
        aria-label="Previous month"
        onClick={() => pushMonth(prevMonth(month))}
      >
        <ChevronLeft className="size-4" />
      </Button>
      <DateFilter
        label={effectiveRange.from === monthRange(month).from && effectiveRange.to === monthRange(month).to ? monthLabel(month) : undefined}
        className="h-8 flex-1 rounded-lg border-0 px-2 shadow-none sm:min-w-[152px]"
      />
      <Button
        variant="ghost"
        size="icon"
        className="size-8 shrink-0 rounded-lg text-muted-foreground"
        aria-label="Next month"
        disabled={atCurrentMonth}
        onClick={() => pushMonth(nextMonth(month))}
      >
        <ChevronRight className="size-4" />
      </Button>
    </div>
  );
};
