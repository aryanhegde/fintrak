"use client";

import { useEffect, useRef, useState } from "react";
import { startOfDay, subDays } from "date-fns";
import { Loader2 } from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { convertAmountToMiliunits } from "@/lib/utils";
import { useCreateTransaction } from "../api/use-create-transaction";
import { useQuickAdd } from "../hooks/use-quick-add";
import { getUserCategories } from "@/features/categories/api/use-get-categories";
import { useBootstrapCategories } from "@/features/categories/api/use-bootstrap-categories";

type QuickAddInput = {
  amount: string;
  categoryId: string | null;
  note: string;
  day: "today" | "yesterday";
  now?: Date;
};

export function quickAddPayload(input: QuickAddInput) {
  const amount = parseFloat(input.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return null;
  }

  const now = input.now ?? new Date();
  const date =
    input.day === "yesterday" ? startOfDay(subDays(now, 1)) : startOfDay(now);

  return {
    amount: convertAmountToMiliunits(-amount),
    categoryId: input.categoryId,
    date,
    notes: input.note.trim() === "" ? null : input.note.trim(),
  };
}

import { useAuth } from "@clerk/nextjs";
import type { Part } from "@/lib/spending";
import { Breakdown } from "./breakdown";
type HistoryEntry = { price: string; count: number; tags: string[] };
type Preferences = { pins: string[]; history: Record<string, HistoryEntry> };
const empty: Preferences = { pins: [], history: {} };

export const QuickAddSheet = () => {
  const { isOpen, onClose } = useQuickAdd();
  const { userId } = useAuth();
  const storageKey = "daily-expenses:" + userId;
  const [prefs, setPrefs] = useState(empty);
  useEffect(() => {
    try {
      setPrefs(JSON.parse(localStorage.getItem(storageKey) ?? "null") ?? empty);
    } catch {
      setPrefs(empty);
    }
  }, [storageKey]);
  function remember(next: Preferences) {
    setPrefs(next);
    try {
      if (userId) localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* Preferences remain available in this session. */
    }
  }
  const [amount, setAmount] = useState("");
  const [key, choose] = useState("");
  const [note, setNote] = useState("");
  const [day, setDay] = useState<"today" | "yesterday">("today");
  const [method, setMethod] = useState<"UPI" | "Cash">("UPI");
  const [parts, setParts] = useState<Part[]>([]);
  const [more, setMore] = useState(false);
  const [merchant, setMerchant] = useState("");
  const [suggested, setSuggested] = useState(false);
  const create = useCreateTransaction();
  const query = getUserCategories({ enabled: isOpen });
  const bootstrap = useBootstrapCategories();
  const attempted = useRef(false);
  const rows = query.data ?? [];
  useEffect(() => {
    if (isOpen && query.isSuccess && !rows.length && !attempted.current) {
      attempted.current = true;
      bootstrap.mutate();
    }
  }, [isOpen, query.isSuccess, rows.length, bootstrap]);
  const byName = (name: string) => rows.find((r) => r.name === name)?.id;
  const shops = [
    "@Zepto",
    "@Blinkit",
    "@Swiggy",
    ...Object.keys(prefs.history).filter((id) => id.startsWith("@")),
  ];
  const all = Array.from(new Set([...rows.map((r) => r.id), ...shops]));
  const favorites = [
    byName("Tea Break") ?? byName("Tea"),
    byName("Cigarettes"),
    byName("Snacks"),
    byName("College"),
    byName("Travel"),
    byName("Eating Out") ?? byName("Food"),
    "@Zepto",
    byName("Groceries"),
  ];
  const top = Array.from(
    new Set([
      ...prefs.pins,
      ...Object.keys(prefs.history).sort(
        (a, b) => prefs.history[b].count - prefs.history[a].count
      ),
      ...favorites,
      ...all,
    ])
  )
    .filter((id): id is string => !!id && all.includes(id))
    .slice(0, 8);
  const label = (id: string) =>
    id.startsWith("@")
      ? id.slice(1)
      : (rows.find((r) => r.id === id)?.name ?? "");
  const shop = key.startsWith("@");
  const selected = rows.find((r) => r.id === key);
  const parent = selected?.parentId ?? key;
  const children = rows.filter((r) => r.parentId === key);
  const options = rows.map((r) => ({ value: r.id, label: r.name }));
  const recent = prefs.history[key]?.tags ?? [];
  const priority = (id: string) =>
    recent.includes(id)
      ? 0
      : [
            "Groceries",
            "Snacks",
            "Chocolates",
            "Personal",
            "Household",
            "Drinks",
          ].includes(label(id))
        ? 1
        : 2;
  function pick(id: string) {
    if (id === key) {
      setMore(false);
      return;
    }
    const price = prefs.history[id]?.price;
    if (!amount || suggested) {
      setAmount(price ?? "");
      setSuggested(!!price);
    }
    choose(id);
    setParts([]);
    setMore(false);
  }
  function reset() {
    setAmount("");
    setSuggested(false);
    choose("");
    setNote("");
    setParts([]);
    setDay("today");
    setMethod("UPI");
    setMerchant("");
    setMore(false);
  }
  const payload = quickAddPayload({
    amount,
    categoryId: selected?.id ?? null,
    note,
    day,
  });
  const valid =
    payload &&
    /^\d+(\.\d{1,2})?$/.test(amount) &&
    parts.every((p) => p.amount === null || p.amount > 0) &&
    parts.reduce((n, p) => n + (p.amount ?? 0), 0) <= -payload.amount;
  function save() {
    if (!valid || !payload) return;
    create.mutate(
      {
        ...payload,
        paymentMethod: method,
        details: parts,
        payee: shop ? label(key) : null,
      },
      {
        onSuccess: () => {
          if (key)
            remember({
              ...prefs,
              history: {
                ...prefs.history,
                [key]: {
                  price: shop ? "" : amount,
                  count: (prefs.history[key]?.count ?? 0) + 1,
                  tags: Array.from(
                    new Set([...parts.map((p) => p.categoryId), ...recent])
                  ),
                },
              },
            });
          reset();
        },
      }
    );
  }
  const chip =
    "rounded-xl border px-3 py-2 text-sm font-medium aria-pressed:bg-primary aria-pressed:text-white";
  return (
    <Sheet
      open={isOpen}
      onOpenChange={() => {
        onClose();
        reset();
      }}
    >
      <SheetContent
        side="bottom"
        className="mx-auto max-h-[92dvh] max-w-xl overflow-y-auto rounded-t-3xl bg-white px-5 pb-3 sm:bottom-4 sm:rounded-3xl"
      >
        <SheetHeader>
          <SheetTitle>Add an expense</SheetTitle>
          <SheetDescription className="sr-only">
            Choose a shortcut or enter just the amount.
          </SheetDescription>
        </SheetHeader>
        <fieldset className="mt-3 space-y-3" disabled={create.isPending}>
          <Input
            value={amount}
            inputMode="decimal"
            autoFocus
            placeholder="₹0"
            aria-label="Amount in rupees"
            className="h-16 rounded-xl text-center text-3xl"
            onFocus={(e) => e.target.select()}
            onChange={(e) => {
              setAmount(e.target.value);
              setSuggested(false);
            }}
          />
          <div className="flex flex-wrap gap-2">
            {(["UPI", "Cash"] as const).map((m) => (
              <button
                key={m}
                className={chip}
                aria-pressed={method === m}
                onClick={() => setMethod(m)}
              >
                {m}
              </button>
            ))}
            <button
              className={chip + " ml-auto"}
              onClick={() => setDay(day === "today" ? "yesterday" : "today")}
            >
              {day === "today" ? "Today" : "Yesterday"}
            </button>
          </div>
          {query.isLoading ? (
            <Loader2 className="animate-spin" />
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {top.map((id) => (
                <button
                  key={id}
                  className={chip + " min-h-12 break-words px-1"}
                  aria-pressed={key === id}
                  onClick={() => pick(id)}
                >
                  {label(id)}
                </button>
              ))}
              <button
                className={chip}
                onClick={() => setMore(!more)}
                aria-expanded={more}
              >
                More
              </button>
            </div>
          )}
          {more && (
            <div className="space-y-2 rounded-xl bg-muted p-3">
              <p className="text-xs">
                Pin up to eight shortcuts. ↑ moves one to the front.
              </p>
              <a
                className="block py-1 text-sm font-medium text-primary"
                href="/categories"
              >
                Set up daily categories →
              </a>
              <div className="max-h-52 overflow-y-auto">
                {all.map((id) => (
                  <div
                    key={id}
                    className="flex items-center gap-3 border-b py-2"
                  >
                    <button
                      className="flex-1 text-left text-sm"
                      onClick={() => pick(id)}
                    >
                      {label(id)}
                    </button>
                    {prefs.pins.includes(id) && (
                      <button
                        aria-label={"Move " + label(id) + " first"}
                        onClick={() =>
                          remember({
                            ...prefs,
                            pins: [id, ...prefs.pins.filter((p) => p !== id)],
                          })
                        }
                      >
                        ↑
                      </button>
                    )}
                    <button
                      className="text-xs text-primary"
                      disabled={
                        prefs.pins.length >= 8 && !prefs.pins.includes(id)
                      }
                      onClick={() =>
                        remember({
                          ...prefs,
                          pins: prefs.pins.includes(id)
                            ? prefs.pins.filter((p) => p !== id)
                            : [...prefs.pins, id],
                        })
                      }
                    >
                      {prefs.pins.includes(id) ? "Unpin" : "Pin"}
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="Other shop"
                  maxLength={120}
                  value={merchant}
                  onChange={(e) => setMerchant(e.target.value)}
                />
                <Button
                  disabled={!merchant.trim()}
                  onClick={() =>
                    pick(
                      shops.find(
                        (shop) =>
                          shop.toLowerCase() ===
                          "@" + merchant.trim().toLowerCase()
                      ) ?? "@" + merchant.trim()
                    )
                  }
                >
                  Use
                </Button>
              </div>
            </div>
          )}
          {key && (
            <button
              className="text-sm font-medium text-primary"
              onClick={() => pick("")}
            >
              {selected?.parentId ? label(parent) + " → " : ""}
              {label(key)} ×
            </button>
          )}
          {!!children.length && (
            <div className="flex flex-wrap gap-2">
              {children.map((r) => (
                <button
                  key={r.id}
                  className={chip}
                  aria-pressed={key === r.id}
                  onClick={() => pick(key === r.id ? parent : r.id)}
                >
                  {r.name}
                </button>
              ))}
            </div>
          )}
          {shop && (
            <Breakdown
              key={key}
              parts={parts}
              change={setParts}
              options={options.sort(
                (a, b) => priority(a.value) - priority(b.value)
              )}
              total={-(payload?.amount ?? 0)}
            />
          )}
          <Input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Note (optional)"
            aria-label="Note"
          />
          {create.isError && (
            <p role="alert">Couldn’t save. Check the details and try again.</p>
          )}
          <div className="sticky bottom-0 bg-white py-2">
            <Button
              className="w-full rounded-xl"
              size="lg"
              disabled={!valid}
              onClick={save}
            >
              {create.isPending
                ? "Saving…"
                : "Save" + (amount ? " ₹" + amount : "")}
            </Button>
          </div>
        </fieldset>
      </SheetContent>
    </Sheet>
  );
};
