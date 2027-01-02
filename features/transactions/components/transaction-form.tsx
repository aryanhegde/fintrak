import { useId, useState } from "react";
import CurrencyInput from "react-currency-input-field";
import CreatableSelect from "react-select/creatable";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  Loader2,
  Smartphone,
  Split,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/date-picker";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { convertAmountToMiliunits, formatCurrency } from "@/lib/utils";
import type { Part } from "@/lib/spending";
import { Breakdown, type CategoryOption } from "./breakdown";

type Method = "Cash" | "UPI" | null;
type Values = {
  date: Date;
  amount: string;
  accountId?: string;
  categoryId?: string | null;
  details?: Part[] | null;
  paymentMethod?: Method;
  payee?: string;
  notes?: string | null;
};
type Props = {
  id?: string;
  defaultValues: Values;
  disabled?: boolean;
  categoryOptions: CategoryOption[];
  onCreateCategory: (name: string, select: (id: string) => void) => void;
  onSubmit: (
    values: Omit<Values, "amount" | "payee"> & {
      amount: number;
      payee: string | null;
    }
  ) => void;
  onCancel?: () => void;
  onDelete?: () => void;
};

export function transactionAmount(value: string, expense: boolean) {
  if (!/^\d+(\.\d{0,3})?$/.test(value)) return 0;
  const n = convertAmountToMiliunits(Number(value));
  return n > 0 && n <= 2147483647 ? (expense ? -n : n) : 0;
}

export function TransactionForm({
  id,
  defaultValues: initial,
  disabled,
  categoryOptions,
  onCreateCategory,
  onSubmit,
  onCancel,
  onDelete,
}: Props) {
  const uid = useId();
  const [expense, setExpense] = useState(!(Number(initial.amount) > 0));
  const [amount, setAmount] = useState(initial.amount.replace(/^-/, ""));
  const [date, setDate] = useState(initial.date);
  const [method, setMethod] = useState<Method>(initial.paymentMethod ?? null);
  const [category, setCategory] = useState(initial.categoryId ?? null);
  const [split, setSplit] = useState(!!initial.details?.length);
  const [parts, setParts] = useState<Part[]>(initial.details ?? []);
  const [payee, setPayee] = useState(initial.payee ?? "");
  const [notes, setNotes] = useState(initial.notes ?? "");
  const [confirm, setConfirm] = useState(false);
  const [touched, touch] = useState(false);
  const signed = transactionAmount(amount, expense);
  const total = Math.abs(signed);
  const mixed = expense && split;
  const validParts =
    parts.length > 0 &&
    parts.every(
      (p) =>
        (p.amount === null || p.amount > 0) &&
        categoryOptions.some((o) => o.value === p.categoryId)
    ) &&
    parts.reduce((n, p) => n + (p.amount ?? 0), 0) <= total;
  const valid = !!signed && (!mixed || validParts);
  const field =
    "h-11 rounded-xl border-border bg-white text-base shadow-none focus-visible:ring-primary/15 focus-visible:ring-offset-0 sm:text-sm";
  const segment =
    "flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg px-2 text-[13px] font-medium text-muted-foreground transition hover:text-primary aria-pressed:bg-white aria-pressed:font-semibold aria-pressed:text-primary aria-pressed:shadow-sm";
  function toggleSplit() {
    if (!split && !parts.length && category)
      setParts([{ categoryId: category, amount: null }]);
    setSplit(!split);
  }
  if (confirm && onDelete)
    return (
      <div className="space-y-5 px-6 pb-6">
        <h3 className="break-words text-lg font-semibold">
          Delete this transaction?
        </h3>
        <p className="break-words text-sm text-muted-foreground">
          {initial.payee || "Transaction"} ·{" "}
          {formatCurrency(Math.abs(Number(initial.amount)))}. This will remove
          the entry from your history and update your totals.
        </p>
        <div className="flex justify-end gap-2">
          <Button
            autoFocus
            variant="outline"
            disabled={disabled}
            onClick={() => setConfirm(false)}
          >
            Keep transaction
          </Button>
          <Button variant="destructive" disabled={disabled} onClick={onDelete}>
            Delete
          </Button>
        </div>
      </div>
    );
  return (
    <form
      className="flex min-h-0 flex-col"
      onSubmit={(e) => {
        e.preventDefault();
        touch(true);
        if (!valid || disabled) return;
        onSubmit({
          date,
          amount: signed,
          paymentMethod: method,
          payee: payee.trim() || null,
          notes: notes.trim() || null,
          categoryId: mixed ? null : category,
          details: mixed ? parts : [],
        });
      }}
    >
      <div className="min-h-0 overflow-y-auto overscroll-contain px-4 pb-5 sm:px-6">
        <fieldset disabled={disabled} className="min-w-0 space-y-4 text-sm">
          <div
            role="group"
            aria-label="Transaction type"
            className="flex rounded-xl bg-muted p-1"
          >
            <button
              className={segment}
              type="button"
              aria-pressed={expense}
              onClick={() => setExpense(true)}
            >
              <ArrowUpRight className="size-4" />
              Expense
            </button>
            <button
              className={segment}
              type="button"
              aria-pressed={!expense}
              onClick={() => setExpense(false)}
            >
              <ArrowDownLeft className="size-4" />
              Income
            </button>
          </div>
          <div className="pb-1">
            <CurrencyInput
              id={uid + "amount"}
              aria-label="Amount in rupees"
              autoFocus={!id}
              prefix="₹ "
              intlConfig={{ locale: "en-IN" }}
              disableAbbreviations
              allowNegativeValue={false}
              decimalsLimit={3}
              inputMode="decimal"
              value={amount}
              placeholder="₹ 0.00"
              className="h-16 w-full rounded-xl bg-white text-center text-[32px] font-semibold tracking-tight tabular-nums caret-primary placeholder:text-muted-foreground/60 focus-visible:outline-primary sm:text-4xl"
              onBlur={() => touch(true)}
              onValueChange={(v) => setAmount(v ?? "")}
            />
            {touched && !signed && (
              <p role="alert" className="text-center text-xs text-destructive">
                Enter an amount above zero and below ₹21,47,484.
              </p>
            )}
          </div>
          <div className="grid min-w-0 gap-4 min-[480px]:grid-cols-2">
            <div className="min-w-0 space-y-1.5 [&>button]:h-11 [&>button]:rounded-xl [&>button]:bg-white [&>button]:px-3">
              <label htmlFor={uid + "date"} className="font-medium">
                Date
              </label>
              <DatePicker
                id={uid + "date"}
                value={date}
                onChange={(v) => v && setDate(v)}
                disabled={disabled}
              />
            </div>
            <div className="space-y-1.5">
              <span className="block font-medium">Payment method</span>
              <div
                role="group"
                aria-label="Payment method"
                className="flex h-11 rounded-xl bg-muted p-1"
              >
                {(["UPI", "Cash", null] as const).map((m) => (
                  <button
                    key={m ?? "none"}
                    type="button"
                    aria-label={m ?? "Unspecified"}
                    className={segment + " min-h-9 px-1 text-xs"}
                    aria-pressed={m === method}
                    onClick={() => setMethod(m)}
                  >
                    {m === "UPI" ? (
                      <Smartphone className="size-3.5" />
                    ) : m === "Cash" ? (
                      <Banknote className="size-3.5" />
                    ) : null}
                    {m ?? "Unset"}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="min-w-0 space-y-2">
            <div className="flex items-center justify-between gap-2">
              {mixed ? (
                <span className="font-medium">Mixed purchase</span>
              ) : (
                <label className="font-medium" htmlFor={uid + "category"}>
                  Category
                </label>
              )}
              {expense && (
                <button
                  type="button"
                  className="flex min-h-7 items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                  aria-pressed={mixed}
                  onClick={toggleSplit}
                >
                  <Split className="size-3.5" />
                  {mixed ? "Use one category" : "Split purchase"}
                </button>
              )}
            </div>
            {mixed ? (
              <Breakdown
                options={categoryOptions}
                parts={parts}
                total={total}
                change={setParts}
              />
            ) : (
              <CreatableSelect<CategoryOption, false>
                inputId={uid + "category"}
                instanceId={uid + "category"}
                options={categoryOptions}
                isClearable
                isDisabled={disabled}
                menuPlacement="auto"
                maxMenuHeight={175}
                placeholder="Choose or create a category"
                value={
                  categoryOptions.find((o) => o.value === category) ?? null
                }
                onChange={(o) => setCategory(o?.value ?? null)}
                onCreateOption={(name) =>
                  onCreateCategory(name.trim(), setCategory)
                }
                getOptionLabel={(o) =>
                  o.parent ? o.parent + " / " + o.label : o.label
                }
                components={{ IndicatorSeparator: null }}
                styles={{
                  control: (base, state) => ({
                    ...base,
                    minHeight: 44,
                    borderRadius: 12,
                    borderColor: state.isFocused ? "#196448" : "#dce3de",
                    boxShadow: "none",
                    "&:hover": { borderColor: "#84aa97" },
                  }),
                  menu: (base) => ({
                    ...base,
                    borderRadius: 12,
                    overflow: "hidden",
                    zIndex: 10,
                  }),
                  option: (base, state) => ({
                    ...base,
                    backgroundColor: state.isSelected
                      ? "#196448"
                      : state.isFocused
                        ? "#edf5f0"
                        : "white",
                    overflowWrap: "anywhere",
                  }),
                }}
              />
            )}
            {split && !expense && parts.length > 0 && (
              <p className="text-xs text-muted-foreground">
                Saving as income removes the split. Switch back to Expense to
                keep it.
              </p>
            )}
          </div>
          <label className="block space-y-1.5 font-medium">
            <span>
              {expense ? "Payee" : "Received from"}{" "}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </span>
            <Input
              maxLength={120}
              className={field + " font-normal"}
              placeholder={expense ? "Merchant or person" : "Name or source"}
              value={payee}
              onChange={(e) => setPayee(e.target.value)}
            />
          </label>
          <label className="block space-y-1.5 font-medium">
            <span>
              Notes{" "}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </span>
            <Textarea
              maxLength={500}
              rows={2}
              className={field + " h-auto min-h-16 resize-y font-normal"}
              placeholder="Add a note"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>
        </fieldset>
      </div>
      <footer className="flex shrink-0 items-center justify-end gap-1.5 border-t bg-muted/30 px-3 py-4 sm:px-6">
        {onDelete && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="mr-auto rounded-xl text-muted-foreground hover:bg-red-50 hover:text-destructive"
            aria-label="Delete transaction"
            title="Delete transaction"
            disabled={disabled}
            onClick={() => setConfirm(true)}
          >
            <Trash2 className="size-4" />
          </Button>
        )}
        <Button
          type="button"
          variant="ghost"
          className="h-11 rounded-xl px-3"
          disabled={disabled}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className="h-11 gap-2 rounded-xl px-4 shadow-sm"
          disabled={!valid || disabled}
        >
          {disabled && <Loader2 className="size-4 animate-spin" />}
          {id ? "Save changes" : "Add transaction"}
        </Button>
      </footer>
    </form>
  );
}
