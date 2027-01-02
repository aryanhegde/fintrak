"use client";

import { useState } from "react";
import { format, isToday } from "date-fns";
import { ChevronDown, Check, SkipForward } from "lucide-react";

import { DatePicker } from "@/components/date-picker";
import { Select } from "@/components/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  formatCurrency,
  convertAmountFromMiliunits,
  convertAmountToMiliunits,
} from "@/lib/utils";
import type { BillOccurrenceDraft, BillOccurrenceEditValues } from "../types";

type Props = {
  draft: BillOccurrenceDraft;
  accounts: { label: string; value: string }[];
  categories: { label: string; value: string }[];
  disabled?: boolean;
  onSave: (values: BillOccurrenceEditValues) => void;
  onSkip: () => void;
};

export function BillDraftCard({
  draft,
  accounts,
  categories,
  disabled,
  onSave,
  onSkip,
}: Props) {
  const [payee, setPayee] = useState(draft.payee);
  const [amount, setAmount] = useState(
    convertAmountFromMiliunits(draft.amount).toFixed(2)
  );
  const [accountId, setAccountId] = useState(draft.accountId);
  const [categoryId, setCategoryId] = useState(draft.categoryId ?? "");
  const [date, setDate] = useState(draft.occurrenceDate);
  const [error, setError] = useState<string | null>(null);

  const handleSave = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedAmount = Number(amount);
    if (!payee.trim()) return setError("Enter a payee.");
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0)
      return setError("Enter an amount greater than zero.");
    if (!accountId) return setError("Choose an account.");
    setError(null);
    onSave({
      payee: payee.trim(),
      amount: convertAmountToMiliunits(parsedAmount),
      accountId,
      categoryId: categoryId || null,
      date,
    });
  };

  return (
    <details className="group rounded-xl border bg-white">
      <summary className="flex cursor-pointer list-none items-center gap-3 p-4 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">
            {draft.payee}
          </span>
          <span className="mt-1 block text-xs text-amber-800">
            {isToday(draft.occurrenceDate)
              ? "Due today"
              : "Due " + format(draft.occurrenceDate, "d MMM yyyy")}
          </span>
        </span>
        <span className="text-sm font-semibold tabular-nums">
          {formatCurrency(draft.amount / 1000)}
        </span>
        <ChevronDown
          aria-hidden="true"
          className="size-4 text-muted-foreground group-open:rotate-180"
        />
      </summary>
      <form onSubmit={handleSave} className="border-t bg-muted/20 p-4">
        <p className="mb-3 text-xs text-muted-foreground">
          Review this expense before saving. Skip leaves it out of your
          transactions.
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <label className="min-w-0 space-y-1.5 text-xs font-medium">
            Payee
            <Input
              value={payee}
              onChange={(event) => setPayee(event.target.value)}
              maxLength={120}
              disabled={disabled}
            />
          </label>
          <label className="min-w-0 space-y-1.5 text-xs font-medium">
            Amount (₹)
            <Input
              type="number"
              min="0.01"
              step="0.01"
              inputMode="decimal"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              disabled={disabled}
            />
          </label>
          <label className="min-w-0 space-y-1.5 text-xs font-medium">
            Account
            <Select
              aria-label={`Account for ${draft.payee}`}
              options={accounts}
              value={accountId}
              onChange={(value) => setAccountId(value ?? "")}
              disabled={disabled}
            />
          </label>
          <label className="min-w-0 space-y-1.5 text-xs font-medium">
            Category (optional)
            <Select
              aria-label={`Category for ${draft.payee}, optional`}
              options={[{ label: "No category", value: "" }, ...categories]}
              value={categoryId}
              onChange={(value) => setCategoryId(value ?? "")}
              disabled={disabled}
            />
          </label>
          <label className="min-w-0 space-y-1.5 text-xs font-medium col-span-full">
            Transaction date
            <DatePicker
              value={date}
              onChange={(value) => value && setDate(value)}
              disabled={disabled}
            />
          </label>
        </div>
        {error && (
          <p role="alert" className="mt-2 text-xs text-destructive">
            {error}
          </p>
        )}
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={onSkip}
          >
            <SkipForward className="mr-1.5 size-4" aria-hidden="true" /> Skip
          </Button>
          <Button size="sm" disabled={disabled}>
            <Check className="mr-1.5 size-4" aria-hidden="true" /> Save
            transaction
          </Button>
        </div>
      </form>
    </details>
  );
}
