"use client";

import { Store } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { formatCurrency } from "@/lib/utils";
import type { spendingReport } from "@/lib/spending";
import { CATEGORY_COLORS } from "./category-colors";

type Merchants = ReturnType<typeof spendingReport>["merchants"];

export function MerchantDialog({ merchants }: { merchants: Merchants }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="gap-2 rounded-xl text-xs text-primary"
        >
          <Store className="size-4" aria-hidden="true" />
          By merchant
        </Button>
      </DialogTrigger>
      <DialogContent
        overlayClassName="bg-[#13271f]/35 backdrop-blur-sm"
        className="flex max-h-[85dvh] w-[calc(100%-2rem)] flex-col gap-0 overflow-hidden rounded-3xl border-0 bg-white p-0 sm:rounded-3xl [&>button]:rounded-full [&>button]:p-2"
      >
        <div className="border-b p-5 pr-14 sm:p-6">
          <DialogTitle className="text-xl tracking-tight">
            Merchant spending
          </DialogTitle>
          <DialogDescription className="mt-1 text-xs">
            Purchases with a payee in this period
          </DialogDescription>
        </div>
        <div className="min-h-0 divide-y overflow-y-auto overscroll-contain">
          {merchants.map((m) => (
            <section className="space-y-4 p-5 sm:p-6" key={m.name}>
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-lg font-semibold uppercase text-primary"
                >
                  {Array.from(m.name)[0]}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="break-words font-semibold">{m.name}</h3>
                  <p className="text-xs text-muted-foreground">
                    {m.count === 1
                      ? "1 purchase"
                      : m.count +
                        " purchases · " +
                        formatCurrency(m.value / m.count / 1000) +
                        " average"}
                  </p>
                </div>
                <p className="font-semibold tabular-nums">
                  {formatCurrency(m.value / 1000)}
                </p>
              </div>
              <div className="space-y-2">
                <div
                  className="flex h-2 gap-0.5 overflow-hidden rounded-full"
                  aria-hidden="true"
                >
                  {m.parts.map((p, i) => (
                    <span
                      key={p.name}
                      style={{
                        flex: p.value,
                        backgroundColor:
                          CATEGORY_COLORS[i % CATEGORY_COLORS.length],
                      }}
                    />
                  ))}
                </div>
                {m.parts.map((p, i) => (
                  <div key={p.name} className="flex items-center gap-2 text-sm">
                    <span
                      className="size-2 shrink-0 rounded-full"
                      style={{
                        backgroundColor:
                          CATEGORY_COLORS[i % CATEGORY_COLORS.length],
                      }}
                    />
                    <span className="min-w-0 flex-1 break-words">{p.name}</span>
                    <span className="tabular-nums">
                      {formatCurrency(p.value / 1000)}
                    </span>
                  </div>
                ))}
              </div>
              {!!m.tags.length && (
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                  Included in orders
                  {m.tags.map((t) => (
                    <span
                      key={t.name}
                      className="max-w-full break-words rounded-lg bg-muted px-2 py-1 text-foreground"
                    >
                      {t.name} × {t.value}
                    </span>
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
