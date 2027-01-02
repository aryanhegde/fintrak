"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getUserCategories } from "@/features/categories/api/use-get-categories";
import { useNewCategory } from "@/features/categories/hooks/use-new-category";
import { CategoriesTable } from "./categories-table";
import { DailySetup } from "./daily-setup";

export default function CategoriesPage() {
  const query = getUserCategories();
  const rows = query.data ?? [];
  const main = rows.filter((r) => !r.parentId).length;
  const sub = rows.length - main;
  const add = useNewCategory((s) => s.onOpen);
  const [expanded, setExpanded] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  return (
    <div className="space-y-6 pb-20">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-semibold leading-tight tracking-[-0.045em] sm:text-4xl">
            Categories
          </h1>
          {query.data && (
            <p className="mt-2 text-sm text-muted-foreground">
              {main} main {main === 1 ? "category" : "categories"} · {sub}{" "}
              {sub === 1 ? "subcategory" : "subcategories"}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2 max-sm:w-full max-sm:[&>button]:flex-1">
          <DailySetup
            rows={rows}
            disabled={!query.data}
            onAdded={(names) => {
              setSearch("");
              setExpanded(names);
            }}
          />
          <Button
            className="h-11 gap-1.5 rounded-xl px-3 shadow-sm sm:px-4"
            onClick={() => add()}
          >
            <Plus aria-hidden="true" className="size-4" />
            Add category
          </Button>
        </div>
      </header>
      {query.isError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border bg-white p-4 text-sm"
        >
          {query.data
            ? "Couldn’t refresh. Showing your last saved list."
            : "Couldn’t load categories."}
          <Button
            variant="outline"
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
          >
            Retry
          </Button>
        </div>
      )}
      {query.isLoading ? (
        <Skeleton className="h-72 rounded-2xl" />
      ) : (
        query.data && (
          <CategoriesTable
            rows={rows}
            expanded={expanded}
            setExpanded={setExpanded}
            search={search}
            setSearch={setSearch}
          />
        )
      )}
    </div>
  );
}
