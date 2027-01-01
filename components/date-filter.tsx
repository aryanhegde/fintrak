"use client";

import { useEffect, useState } from "react";
import { format, parseISO } from "date-fns";
import { DateRange } from "react-day-picker";
import { CalendarDays, ChevronDown } from "lucide-react";
import qs from "query-string";
import { useMedia } from "react-use";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

import { cn, formatDateRange } from "@/lib/utils";
import { effectiveRangeForPathname } from "@/lib/query-range";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  PopoverClose,
} from "@/components/ui/popover";

type CompleteDateRange = {
  from: Date;
  to: Date;
};

const toDateRange = (range: {
  from: string;
  to: string;
}): CompleteDateRange => ({
  from: parseISO(range.from),
  to: parseISO(range.to),
});

export const DateFilter = ({ label, className }: { label?: string; className?: string }) => {
  const isWide = useMedia("(min-width: 640px)", false);
  const router = useRouter();
  const pathname = usePathname();

  const params = useSearchParams();
  const accountId = params.get("accountId");
  const from = params.get("from");
  const to = params.get("to");
  const now = new Date();

  const effectiveRange = effectiveRangeForPathname(
    pathname,
    { from, to },
    now
  );
  const defaultRange = effectiveRangeForPathname(pathname, {}, now);
  const effectiveFrom = effectiveRange.from;
  const effectiveTo = effectiveRange.to;

  const [date, setDate] = useState<DateRange | undefined>(() =>
    toDateRange(effectiveRange)
  );

  useEffect(() => {
    setDate(toDateRange({ from: effectiveFrom, to: effectiveTo }));
  }, [effectiveFrom, effectiveTo]);

  const pushToUrl = (dateRange: DateRange | undefined) => {
    const range = dateRange?.from && dateRange.to
      ? {
          from: format(dateRange.from, "yyyy-MM-dd"),
          to: format(dateRange.to, "yyyy-MM-dd"),
        }
      : defaultRange;
    const query = {
      ...range,
      accountId,
    };

    const url = qs.stringifyUrl(
      {
        url: pathname,
        query,
      },
      { skipEmptyString: true, skipNull: true }
    );

    router.push(url, { scroll: false });
  };

  const onReset = () => {
    setDate(toDateRange(defaultRange));
    pushToUrl(undefined);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          size="sm"
          variant="outline"
          aria-label={`Choose date range, ${label ?? formatDateRange(toDateRange(effectiveRange))}`}
          className={cn("h-10 w-full gap-2 rounded-xl border-border bg-white px-3.5 text-xs font-medium shadow-sm shadow-black/[0.02] sm:w-auto", className)}
        >
          <CalendarDays className="size-3.5 text-muted-foreground" aria-hidden="true" />
          <span>{label ?? formatDateRange(toDateRange(effectiveRange))}</span>
          <ChevronDown className="ml-2 size-4 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto max-w-[calc(100vw-2rem)] rounded-2xl p-0" align="start">
        <Calendar
          key={`${effectiveFrom}:${effectiveTo}`}
          initialFocus
          mode="range"
          defaultMonth={date?.from}
          selected={date}
          onSelect={setDate}
          numberOfMonths={isWide ? 2 : 1}
        />
        <div className="p-4 w-full flex items-center gap-x-2">
          <PopoverClose asChild>
            <Button
              onClick={onReset}
              disabled={!date?.from || !date?.to}
              className="w-full"
              variant="outline"
            >
              Reset
            </Button>
          </PopoverClose>
          <PopoverClose asChild>
            <Button
              onClick={() => pushToUrl(date)}
              disabled={!date?.from || !date?.to}
              className="w-full"
            >
              Apply
            </Button>
          </PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  );
};
