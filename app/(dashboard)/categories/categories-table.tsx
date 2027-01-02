"use client";

import { useState } from "react";
import {
  CheckSquare,
  ChevronDown,
  CornerDownRight,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useNewCategory } from "@/features/categories/hooks/use-new-category";
import { useOpenCategory } from "@/features/categories/hooks/use-open-category";
import { useBulkDeleteCategories } from "@/features/categories/api/use-bulk-delete-categories";
import type { Category } from "@/lib/spending";
import { categoryGroups } from "@/lib/daily-categories";
import { CategoryIcon } from "./category-icon";
import Actions from "./actions";

type Props = {
  rows: Category[];
  expanded: string[];
  setExpanded: (names: string[]) => void;
  search: string;
  setSearch: (text: string) => void;
};
export function CategoriesTable({
  rows,
  expanded,
  setExpanded,
  search,
  setSearch,
}: Props) {
  const add = useNewCategory((s) => s.onOpen);
  const edit = useOpenCategory((s) => s.onOpen);
  const remove = useBulkDeleteCategories();
  const [selecting, select] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);
  const [confirm, setConfirm] = useState(false);
  const groups = categoryGroups(rows, search);
  const parents = groups
    .filter((g) => g.children.length)
    .map((g) => g.row.name);
  const all = parents.every((name) => expanded.includes(name));
  const selected = rows.filter((r) => checked.includes(r.id));
  const toggle = (name: string) =>
    setExpanded(
      expanded.includes(name)
        ? expanded.filter((n) => n !== name)
        : [...expanded, name]
    );
  const toggleId = (id: string) =>
    setChecked(
      checked.includes(id) ? checked.filter((v) => v !== id) : [...checked, id]
    );
  const finish = () => {
    select(false);
    setChecked([]);
    setConfirm(false);
  };
  const searching = !!search.trim();
  const results = groups
    .flatMap(({ row, children }) => [row, ...children])
    .filter((row) =>
      row.name.toLowerCase().includes(search.trim().toLowerCase())
    )
    .map((row) => row.id);
  const allSelected =
    results.length > 0 && results.every((id) => checked.includes(id));
  const iconStyle =
    "size-10 shrink-0 rounded-xl text-muted-foreground hover:bg-accent hover:text-primary";
  function checkbox(row: Category) {
    return (
      selecting && (
        <Checkbox
          aria-label={"Select " + row.name}
          checked={checked.includes(row.id)}
          onCheckedChange={() => toggleId(row.id)}
        />
      )
    );
  }
  return (
    <section
      aria-label="Category list"
      className="overflow-hidden rounded-2xl border bg-white shadow-sm"
    >
      {rows.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-b p-3 sm:px-5 sm:py-4">
          <div className="relative w-full sm:max-w-xs sm:flex-1">
            <Search
              aria-hidden="true"
              className="absolute left-3 top-3 size-4 text-muted-foreground"
            />
            <Input
              aria-label="Search categories and subcategories"
              placeholder="Search categories and subcategories"
              className="rounded-xl bg-muted/40 pl-9 pr-9 text-[13px]"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                aria-label="Clear search"
                onClick={() => setSearch("")}
                className="absolute right-0 top-0 grid size-10 place-items-center"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
          {!searching && parents.length > 0 && (
            <Button
              variant="ghost"
              className="ml-auto rounded-xl px-3 text-[13px] text-primary"
              onClick={() => setExpanded(all ? [] : parents)}
            >
              {all ? "Collapse all" : "Expand all"}
            </Button>
          )}
          <Button
            variant={selecting ? "secondary" : "ghost"}
            className="gap-2 rounded-xl px-3 text-[13px] text-muted-foreground"
            onClick={() => (selecting ? finish() : select(true))}
          >
            <CheckSquare aria-hidden="true" className="size-4" />
            {selecting ? "Done" : "Select"}
          </Button>
        </div>
      )}
      {selecting && (
        <div className="flex flex-wrap items-center gap-3 border-b bg-accent/50 px-4 py-2 text-xs">
          <button
            className="py-2 font-medium text-primary"
            disabled={!results.length}
            onClick={() =>
              setChecked(
                allSelected
                  ? checked.filter((id) => !results.includes(id))
                  : Array.from(new Set([...checked, ...results]))
              )
            }
          >
            {allSelected ? "Deselect" : "Select"}{" "}
            {searching ? "results" : "all"}
          </button>
          <span aria-live="polite">
            {selected.length} selected
            {selected.length > 500 ? " · Select up to 500 at a time" : ""}
          </span>
          <Button
            variant="ghost"
            className="ml-auto gap-2 text-xs text-destructive"
            disabled={!selected.length || selected.length > 500}
            onClick={() => setConfirm(true)}
          >
            <Trash2 className="size-4" />
            Delete
          </Button>
        </div>
      )}
      {!rows.length ? (
        <div className="p-10 text-center">
          <h2 className="font-semibold">No categories yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Add your own or choose groups in Daily setup.
          </p>
        </div>
      ) : !groups.length ? (
        <p
          role="status"
          className="p-10 text-center text-sm text-muted-foreground"
        >
          No matching categories.
        </p>
      ) : (
        <ul className="divide-y">
          {groups.map(({ row, children }) => {
            const open = searching || expanded.includes(row.name);
            const nested = !!children.length;
            return (
              <li key={row.id}>
                <div className="flex items-center gap-2 px-3 py-2.5 hover:bg-muted/30 sm:px-5">
                  {checkbox(row)}
                  <button
                    className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg text-left text-sm font-semibold"
                    aria-expanded={nested && !searching ? open : undefined}
                    onClick={() =>
                      nested && !searching
                        ? toggle(row.name)
                        : selecting
                          ? toggleId(row.id)
                          : edit(row.id)
                    }
                  >
                    <CategoryIcon name={row.name} />
                    <span className="min-w-0 break-words">{row.name}</span>
                    {nested && !searching && (
                      <ChevronDown
                        aria-hidden="true"
                        className={`size-4 shrink-0 text-muted-foreground transition-transform ${open ? "" : "-rotate-90"}`}
                      />
                    )}
                  </button>
                  {nested && (
                    <span className="mr-3 hidden text-xs text-muted-foreground sm:inline">
                      {children.length}{" "}
                      {children.length === 1 ? "subcategory" : "subcategories"}
                    </span>
                  )}
                  {!selecting && (
                    <div className="flex">
                      <Button
                        variant="ghost"
                        size="icon"
                        className={iconStyle}
                        title="Add subcategory"
                        aria-label={"Add subcategory to " + row.name}
                        onClick={() => {
                          if (!open) toggle(row.name);
                          add(row.id);
                        }}
                      >
                        <Plus className="size-[18px]" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className={iconStyle}
                        title="Edit category"
                        aria-label={"Edit " + row.name}
                        onClick={() => edit(row.id)}
                      >
                        <Pencil className="size-4" />
                      </Button>
                    </div>
                  )}
                </div>
                {nested && open && (
                  <ul className="pb-2 pl-8 pr-4 sm:pl-10 sm:pr-6">
                    {children.map((child) => (
                      <li
                        key={child.id}
                        className="flex items-center gap-3 rounded-lg px-1 hover:bg-muted/50"
                      >
                        <CornerDownRight
                          aria-hidden="true"
                          className="size-4 shrink-0 text-muted-foreground/70"
                        />
                        {checkbox(child)}
                        <button
                          className="min-h-11 min-w-0 flex-1 break-words text-left text-sm"
                          onClick={() =>
                            selecting ? toggleId(child.id) : edit(child.id)
                          }
                        >
                          {child.name}
                        </button>
                        {!selecting && (
                          <Actions id={child.id} name={child.name} />
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent className="w-[calc(100%-2rem)] rounded-2xl bg-white sm:rounded-2xl">
          <DialogTitle>
            Delete {selected.length}{" "}
            {selected.length === 1 ? "category" : "categories"}?
          </DialogTitle>
          <DialogDescription>
            Transactions stay in your history. Any remaining subcategories of
            deleted groups become main categories.
          </DialogDescription>
          <ul className="max-h-[35dvh] overflow-y-auto rounded-xl bg-muted p-3 text-sm">
            {selected.map((row) => (
              <li className="break-words py-1" key={row.id}>
                {row.name}
              </li>
            ))}
          </ul>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setConfirm(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={remove.isPending || !selected.length}
              onClick={() =>
                remove.mutate(
                  { ids: selected.map((r) => r.id) },
                  { onSuccess: finish }
                )
              }
            >
              Delete selected
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
