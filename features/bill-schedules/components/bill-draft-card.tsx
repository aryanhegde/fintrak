"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Check, SkipForward } from "lucide-react";

import { DatePicker } from "@/components/date-picker";
import { Select } from "@/components/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { convertAmountFromMiliunits, convertAmountToMiliunits } from "@/lib/utils";
import type { BillOccurrenceDraft, BillOccurrenceEditValues } from "../types";

type Props = {
  draft: BillOccurrenceDraft;
  accounts: { label: string; value: string }[];
  categories: { label: string; value: string }[];
  disabled?: boolean;
  onSave: (values: BillOccurrenceEditValues) => void;
  onSkip: () => void;
};

export function BillDraftCard({ draft, accounts, categories, disabled, onSave, onSkip }: Props) {
  const [payee, setPayee] = useState(draft.payee);
  const [amount, setAmount] = useState(convertAmountFromMiliunits(draft.amount).toFixed(2));
  const [accountId, setAccountId] = useState(draft.accountId);
  const [categoryId, setCategoryId] = useState(draft.categoryId ?? "");
  const [date, setDate] = useState(draft.occurrenceDate);
  const [error, setError] = useState<string | null>(null);

  const handleSave = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedAmount = Number(amount);
    if (!payee.trim()) return setError("Enter a payee.");
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) return setError("Enter an amount greater than zero.");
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
    <form onSubmit={handleSave} className="rounded-xl border border-border bg-muted/20 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold">{draft.payee}</p>
          <p className="mt-1 text-xs text-muted-foreground">Due {format(draft.occurrenceDate, "MMM d, yyyy")} · Review before saving</p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1.5 text-xs font-medium">
          Payee
          <Input value={payee} onChange={(event) => setPayee(event.target.value)} maxLength={120} disabled={disabled} />
        </label>
        <label className="space-y-1.5 text-xs font-medium">
          Amount
          <Input type="number" min="0.01" step="0.01" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} disabled={disabled} />
        </label>
        <label className="space-y-1.5 text-xs font-medium">
          Account
          <Select aria-label={`Account for ${draft.payee}`} options={accounts} value={accountId} onChange={(value) => setAccountId(value ?? "")} disabled={disabled} />
        </label>
        <label className="space-y-1.5 text-xs font-medium">
          Category (optional)
          <Select aria-label={`Category for ${draft.payee}, optional`} options={[{ label: "No category", value: "" }, ...categories]} value={categoryId} onChange={(value) => setCategoryId(value ?? "")} disabled={disabled} />
        </label>
        <label className="space-y-1.5 text-xs font-medium sm:col-span-2">
          Transaction date
          <DatePicker value={date} onChange={(value) => value && setDate(value)} disabled={disabled} />
        </label>
      </div>
      {error && <p role="alert" className="mt-2 text-xs text-destructive">{error}</p>}
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <Button type="button" variant="outline" size="sm" disabled={disabled} onClick={onSkip}>
          <SkipForward className="mr-1.5 size-4" aria-hidden="true" /> Skip
        </Button>
        <Button size="sm" disabled={disabled}>
          <Check className="mr-1.5 size-4" aria-hidden="true" /> Save transaction
        </Button>
      </div>
    </form>
  );
}
