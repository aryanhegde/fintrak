"use client";

import { AlertCircle, Plus, RefreshCw, Tags } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useNewCategory } from "@/features/categories/hooks/use-new-category";
import { useBulkDeleteCategories } from "@/features/categories/api/use-bulk-delete-categories";
import { getUserCategories } from "@/features/categories/api/use-get-categories";

import { CategoriesTable, CategoriesTableSkeleton } from "./categories-table";

const CategoriesPage = () => {
  const newCategory = useNewCategory();
  const deleteCategories = useBulkDeleteCategories();
  const categoriesQuery = getUserCategories();
  const categories = categoriesQuery.data || [];

  return (
    <div className="w-full space-y-7 pb-8">
      <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-primary">A place for every transaction</p>
          <h1 className="text-3xl font-semibold tracking-[-0.045em] sm:text-[36px] sm:leading-tight">Categories</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Organize your income and spending, your way.</p>
        </div>
        <Button onClick={newCategory.onOpen} className="h-10 w-full rounded-xl px-4 shadow-sm sm:w-auto">
          <Plus className="mr-2 size-4" aria-hidden="true" />
          Add category
        </Button>
      </div>

      <div className="border-t border-border pt-6">
        <section aria-labelledby="categories-list-heading" className="overflow-hidden rounded-2xl border border-border bg-white">
          <div className="flex items-center gap-3 border-b border-border/70 px-5 py-5 sm:px-6">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
              <Tags className="size-[18px]" strokeWidth={1.5} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 id="categories-list-heading" className="text-sm font-semibold tracking-tight">Your categories</h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Simple labels. A clearer financial picture.</p>
            </div>
            {!categoriesQuery.isLoading && categoriesQuery.data !== undefined && (
              <span className="rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-medium tabular-nums text-muted-foreground" aria-label={`${categories.length} categories`}>
                {categories.length}
              </span>
            )}
          </div>

          {categoriesQuery.isError && categoriesQuery.data !== undefined && (
            <div role="status" className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 bg-muted/40 px-5 py-3 text-xs text-muted-foreground sm:px-6">
              <span>Couldn’t refresh. Showing your last available categories.</span>
              <Button size="sm" variant="ghost" disabled={categoriesQuery.isFetching} onClick={() => void categoriesQuery.refetch()} className="h-7 text-xs">
                <RefreshCw className={`mr-1.5 size-3 ${categoriesQuery.isFetching ? "animate-spin" : ""}`} aria-hidden="true" />
                Retry refresh
              </Button>
            </div>
          )}

          {categoriesQuery.isLoading ? (
            <CategoriesTableSkeleton />
          ) : categoriesQuery.isError && categoriesQuery.data === undefined ? (
            <div role="alert" className="flex flex-col items-center px-6 py-20 text-center">
              <span className="mb-5 flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                <AlertCircle className="size-6" strokeWidth={1.5} aria-hidden="true" />
              </span>
              <h3 className="text-base font-semibold tracking-tight">Unable to load categories</h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">Your categories could not be loaded. Please try again.</p>
              <Button variant="outline" className="mt-6 rounded-xl" onClick={() => void categoriesQuery.refetch()} disabled={categoriesQuery.isFetching}>
                <RefreshCw className={`mr-2 size-4 ${categoriesQuery.isFetching ? "animate-spin" : ""}`} aria-hidden="true" />
                {categoriesQuery.isFetching ? "Retrying…" : "Try again"}
              </Button>
            </div>
          ) : (
            <CategoriesTable
              data={categories}
              onAddNew={newCategory.onOpen}
              onDelete={(rows) => {
                const ids = rows.map((row) => row.original.id);
                deleteCategories.mutate({ ids });
              }}
              disabled={deleteCategories.isPending}
            />
          )}
        </section>
      </div>
    </div>
  );
};

export default CategoriesPage;
