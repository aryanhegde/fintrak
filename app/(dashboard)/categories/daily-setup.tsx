import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, Layers, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { client } from "@/lib/hono";
import { dailyGroups } from "@/lib/daily-categories";
import type { Category } from "@/lib/spending";
import { CategoryIcon } from "./category-icon";

export function DailySetup({
  rows,
  disabled,
  onAdded,
}: {
  rows: Category[];
  disabled: boolean;
  onAdded: (names: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const options = dailyGroups(rows);
  const chosen = options.filter((group) => selected.includes(group.key));
  const count = chosen.reduce((sum, g) => sum + g.children.length, 0);
  const newParents = chosen.filter((g) => !g.parentId).length;
  const cache = useQueryClient();
  const setup = useMutation({
    mutationFn: async () => {
      const response = await client.api.categories.organize.$post({
        json: { groups: chosen.map((g) => g.key) },
      });
      if (!response.ok) throw new Error();
    },
    onSuccess: async () => {
      await cache.invalidateQueries({ queryKey: ["categories"] });
      onAdded(chosen.map((g) => g.name));
      setOpen(false);
      toast.success("Daily categories added");
    },
    onError: () => {
      cache.invalidateQueries({ queryKey: ["categories"] });
      toast.error(
        "Couldn’t add categories. Check your selection and try again."
      );
    },
  });
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!setup.isPending) {
          setOpen(value);
          setSelected([]);
        }
      }}
    >
      <DialogTrigger asChild>
        <Button
          disabled={disabled}
          variant="outline"
          className="h-11 gap-2 rounded-xl bg-white px-3 text-sm"
        >
          <Layers className="size-4" aria-hidden="true" />
          Daily setup
        </Button>
      </DialogTrigger>
      <DialogContent
        overlayClassName="bg-[#13271f]/[0.35] backdrop-blur-[3px]"
        className="flex max-h-[90dvh] w-[calc(100%-2rem)] flex-col gap-0 overflow-hidden rounded-3xl border-none bg-white p-0 sm:max-w-[540px] sm:rounded-3xl"
      >
        <DialogHeader className="border-b p-5 pr-11 text-left sm:p-6">
          <DialogTitle className="text-xl">Daily setup</DialogTitle>
          <DialogDescription>
            Pick the groups you use. Only missing categories are shown. Your
            existing categories stay in place.
          </DialogDescription>
        </DialogHeader>
        <div className="min-h-0 overflow-y-auto overscroll-contain p-2">
          {!options.length && (
            <p className="p-6 text-center text-sm text-muted-foreground">
              No new categories to add.
            </p>
          )}
          {options.map((g) => {
            const checked = selected.includes(g.key);
            return (
              <label
                key={g.key}
                className="flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-3.5 transition hover:bg-muted/60 has-[:checked]:bg-accent/60 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-inset has-[:focus-visible]:ring-primary"
              >
                <CategoryIcon name={g.name} />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2 text-sm font-semibold">
                    {g.name}
                    <span className="text-xs font-normal text-muted-foreground">
                      {g.parentId ? "Existing group" : "New group"}
                    </span>
                  </span>
                  <span className="mt-1 block text-xs leading-5 text-muted-foreground">
                    {g.children.join(" · ")}
                  </span>
                </span>
                <input
                  type="checkbox"
                  className="peer sr-only"
                  checked={checked}
                  disabled={setup.isPending}
                  onChange={() =>
                    setSelected(
                      checked
                        ? selected.filter((k) => k !== g.key)
                        : [...selected, g.key]
                    )
                  }
                />
                <span
                  aria-hidden="true"
                  className="grid size-5 place-items-center rounded-md border border-muted-foreground/50 text-white peer-checked:border-primary peer-checked:bg-primary"
                >
                  {checked && <Check className="size-4" />}
                </span>
              </label>
            );
          })}
        </div>
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t bg-muted/30 p-4 sm:px-6">
          <span className="text-xs text-muted-foreground" aria-live="polite">
            {newParents} new {newParents === 1 ? "group" : "groups"} · {count}{" "}
            {count === 1 ? "subcategory" : "subcategories"}
          </span>
          <div className="ml-auto flex gap-2">
            <Button
              variant="ghost"
              disabled={setup.isPending}
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              disabled={!count || setup.isPending}
              className="gap-2 rounded-xl"
              onClick={() => setup.mutate()}
            >
              {setup.isPending && <Loader2 className="size-4 animate-spin" />}
              Apply selection
            </Button>
          </div>
        </footer>
      </DialogContent>
    </Dialog>
  );
}
