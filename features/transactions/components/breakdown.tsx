import { useState } from "react";
import { Check, Search, X } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import type { Part } from "@/lib/spending";

export type CategoryOption = { value: string; label: string; parent?: string };

export function Breakdown({
  parts,
  change,
  options,
  total,
}: {
  parts: Part[];
  change: (next: Part[]) => void;
  options: CategoryOption[];
  total: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const [search, setSearch] = useState("");
  const available = options.filter(
    (o) => !parts.some((p) => p.categoryId === o.value)
  );
  const visible = expanded
    ? available.filter((o) =>
        [o.parent, o.label]
          .join(" ")
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      )
    : available.slice(0, 5);
  const used = parts.reduce((n, p) => n + (p.amount ?? 0), 0);
  const remainder = total - used;
  const missing = parts.filter((p) => p.amount === null);
  function set(id: string, amount: number | null) {
    change(parts.map((p) => (p.categoryId === id ? { ...p, amount } : p)));
  }
  return (
    <div className="min-w-0 space-y-3 rounded-2xl border border-border bg-muted/30 p-3.5 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-semibold">Categories</span>
        {(expanded || available.length > 5) && (
          <button
            className="flex items-center gap-1.5 text-xs font-semibold text-primary"
            type="button"
            aria-expanded={expanded}
            onClick={() => {
              setSearch("");
              setExpanded(!expanded);
            }}
          >
            {expanded ? (
              "Show fewer"
            ) : (
              <>
                <Search className="size-3.5" />
                Search all
              </>
            )}
          </button>
        )}
      </div>
      {expanded && (
        <input
          aria-label="Find categories"
          type="search"
          value={search}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.preventDefault();
          }}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Find a category"
          className="h-10 w-full rounded-lg border bg-white px-3"
        />
      )}
      <div
        className={
          expanded
            ? "flex max-h-36 flex-wrap gap-2 overflow-y-auto"
            : "flex flex-wrap gap-2"
        }
      >
        {visible.map((o) => (
          <button
            key={o.value}
            className="max-w-full break-words rounded-lg border bg-white px-3 py-2 text-xs font-medium hover:border-primary/50 hover:text-primary"
            type="button"
            onClick={() => {
              change([...parts, { categoryId: o.value, amount: null }]);
              setSearch("");
              setExpanded(false);
            }}
          >
            {expanded && o.parent ? o.parent + " / " : ""}
            {o.label}
          </button>
        ))}
        {!visible.length && (
          <p className="text-xs text-muted-foreground">
            {!options.length
              ? "Create a category first."
              : !available.length
                ? "All categories selected."
                : "No matching categories."}
          </p>
        )}
      </div>
      {parts.length > 0 && (
        <div className="divide-y border-t">
          {parts.map((p) => {
            const option = options.find((o) => o.value === p.categoryId);
            const label = option?.label ?? "Deleted category";
            return (
              <div key={p.categoryId} className="flex items-center gap-2 py-2">
                <Check
                  className="size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1 break-words text-[13px] font-medium">
                  {label}
                </span>
                <label className="flex h-10 w-[108px] shrink-0 items-center gap-1 rounded-lg border bg-white px-2 text-xs text-muted-foreground focus-within:border-primary">
                  ₹
                  <input
                    type="number"
                    step="0.001"
                    min="0.01"
                    inputMode="decimal"
                    aria-label={label + " amount in rupees, optional"}
                    placeholder="Optional"
                    className="min-w-0 flex-1 appearance-none bg-transparent text-right text-sm tabular-nums text-foreground outline-none [&::-webkit-inner-spin-button]:appearance-none"
                    value={p.amount === null ? "" : p.amount / 1000}
                    onChange={(e) =>
                      set(
                        p.categoryId,
                        e.target.value
                          ? Math.round(Number(e.target.value) * 1000)
                          : null
                      )
                    }
                  />
                </label>
                <button
                  type="button"
                  className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-white hover:text-destructive"
                  aria-label={"Remove " + label}
                  onClick={() =>
                    change(
                      parts.filter((item) => item.categoryId !== p.categoryId)
                    )
                  }
                >
                  <X className="size-4" />
                </button>
              </div>
            );
          })}
          <div className="space-y-2 pt-3">
            <div
              className="flex flex-wrap justify-between gap-2 text-xs"
              role="status"
            >
              <span
                className={
                  remainder < 0
                    ? "font-semibold text-destructive"
                    : "text-muted-foreground"
                }
              >
                {remainder < 0
                  ? "Over by " + formatCurrency(-remainder / 1000)
                  : !used
                    ? "Amounts are optional"
                    : remainder === 0
                      ? "Fully allocated"
                      : formatCurrency(remainder / 1000) + " unallocated"}
              </span>
              {missing.length === 1 && remainder > 0 && (
                <button
                  type="button"
                  className="font-semibold text-primary"
                  onClick={() => set(missing[0].categoryId, remainder)}
                >
                  Fill {formatCurrency(remainder / 1000)}
                </button>
              )}
            </div>
            {used > 0 && (
              <div className="h-1 overflow-hidden rounded-full bg-border">
                <div
                  className={
                    remainder < 0
                      ? "h-full bg-destructive"
                      : "h-full bg-primary"
                  }
                  style={{
                    width:
                      Math.min(100, (used / Math.max(1, total)) * 100) + "%",
                  }}
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
