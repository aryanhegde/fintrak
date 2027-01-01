"use client";

import { ArrowDownLeft, ArrowUpRight, Wallet } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { cn, formatCurrency } from "@/lib/utils";

import { summarizeTransactions } from "./lib";

type Props = {
  transactions: { amount: number }[];
};

export const TransactionsSummary = ({ transactions }: Props) => {
  const { inflow, outflow, net } = summarizeTransactions(transactions);
  const tiles = [
    { label: "Total spent", value: outflow, icon: ArrowUpRight, detail: "Your spending for this period", featured: true },
    { label: "Total income", value: inflow, icon: ArrowDownLeft, detail: "Money received this period", featured: false },
    { label: "Net cashflow", value: net, icon: Wallet, detail: "Income minus expenses", featured: false },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 min-[375px]:grid-cols-2 sm:grid-cols-3 sm:gap-4">
      {tiles.map(({ label, value, icon: Icon, detail, featured }) => (
        <section
          key={label}
          className={cn(
            "min-w-0 rounded-2xl border p-5 sm:p-6",
            featured ? "min-[375px]:col-span-2 border-primary bg-primary text-white sm:col-span-1" : "border-border bg-white"
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className={cn("text-xs font-medium", featured ? "text-emerald-50/80" : "text-muted-foreground")}>{label}</h2>
            <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full", featured ? "bg-white/10" : "bg-muted")}>
              <Icon className={cn("size-4", featured ? "text-emerald-100" : "text-muted-foreground")} strokeWidth={1.5} aria-hidden="true" />
            </span>
          </div>
          <p className="mt-4 break-words text-2xl min-[390px]:text-[26px] font-semibold leading-tight tracking-[-0.045em] tabular-nums sm:text-[30px] lg:text-[34px]">{formatCurrency(value)}</p>
          <p className={cn("mt-4 text-[11px]", featured ? "text-emerald-50/70" : "text-muted-foreground")}>{detail}</p>
        </section>
      ))}
    </div>
  );
};

export const SummaryTilesLoading = () => (
  <div className="grid grid-cols-1 gap-3 min-[375px]:grid-cols-2 sm:grid-cols-3 sm:gap-4" role="status" aria-label="Loading transaction totals">
    {[0, 1, 2].map((index) => (
      <div key={index} className={cn("min-w-0 rounded-2xl border border-border bg-white p-5 sm:p-6", index === 0 && "min-[375px]:col-span-2 sm:col-span-1")}>
        <div className="flex items-center justify-between gap-2"><Skeleton className="h-3 w-20" /><Skeleton className="size-8 shrink-0 rounded-full" /></div>
        <Skeleton className="mt-4 h-9 w-full max-w-36" />
        <Skeleton className="mt-4 h-3 w-full max-w-40" />
      </div>
    ))}
  </div>
);
