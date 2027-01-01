"use client";

import * as React from "react";
import {
  ColumnFiltersState,
  Row,
  SortingState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { ChevronLeft, ChevronRight, Plus, Search, SearchX, Tags, Trash2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useConfirm } from "@/hooks/use-confirm";
import { cn } from "@/lib/utils";

import { columns, type ResponseType } from "./columns";

type Props = {
  data: ResponseType[];
  onDelete: (rows: Row<ResponseType>[]) => void;
  onAddNew: () => void;
  disabled?: boolean;
};

export function CategoriesTable({ data, onDelete, onAddNew, disabled }: Props) {
  const [ConfirmDialog, confirm] = useConfirm(
    "Delete selected categories?",
    "The selected categories will be deleted. This action cannot be undone."
  );
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [rowSelection, setRowSelection] = React.useState({});

  const table = useReactTable({
    data,
    columns,
    getRowId: (row) => row.id,
    enableRowSelection: !disabled,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onRowSelectionChange: setRowSelection,
    state: { sorting, columnFilters, rowSelection },
  });

  const searchQuery = (table.getColumn("name")?.getFilterValue() as string) ?? "";
  const selectedRows = table.getFilteredSelectedRowModel().rows;
  const filteredCount = table.getFilteredRowModel().rows.length;
  const { pageIndex, pageSize } = table.getState().pagination;
  const rangeStart = filteredCount === 0 ? 0 : pageIndex * pageSize + 1;
  const rangeEnd = Math.min((pageIndex + 1) * pageSize, filteredCount);
  const isEmpty = data.length === 0;

  return (
    <div>
      <ConfirmDialog />
      {!isEmpty && (
        <div className="flex flex-col gap-3 border-b border-border/70 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              placeholder="Search categories…"
              aria-label="Search categories by name"
              value={searchQuery}
              onChange={(event) => table.getColumn("name")?.setFilterValue(event.target.value)}
              className="h-10 rounded-xl border-border bg-muted/40 pl-9 pr-9 text-sm focus-visible:ring-1 focus-visible:ring-offset-0"
            />
            {searchQuery && (
              <button type="button" aria-label="Clear category search" onClick={() => table.getColumn("name")?.setFilterValue("")} className="absolute right-2 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <X className="size-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
          <p className="text-xs tabular-nums text-muted-foreground sm:ml-auto" aria-live="polite">
            {searchQuery ? `${filteredCount} ${filteredCount === 1 ? "match" : "matches"}` : `${data.length} ${data.length === 1 ? "category" : "categories"}`}
          </p>
        </div>
      )}

      {selectedRows.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 border-b border-border/70 bg-accent/60 px-5 py-2.5 sm:px-6">
          <span className="text-xs font-medium tabular-nums text-primary">{selectedRows.length} selected</span>
          <Button variant="ghost" size="sm" onClick={() => table.resetRowSelection()} className="h-8 px-2 text-xs text-muted-foreground">Clear selection</Button>
          <Button
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={async () => {
              const ok = await confirm();
              if (ok) {
                onDelete(selectedRows);
                table.resetRowSelection();
              }
            }}
            className="ml-auto h-8 rounded-lg border-destructive/20 bg-white px-3 text-xs text-destructive hover:bg-destructive/5 hover:text-destructive"
          >
            <Trash2 className="mr-1.5 size-3.5" aria-hidden="true" />
            Delete selected
          </Button>
        </div>
      )}

      {filteredCount === 0 ? (
        <div className="flex flex-col items-center px-6 py-20 text-center">
          <span className={cn("mb-5 flex size-14 items-center justify-center rounded-2xl", isEmpty ? "bg-accent text-primary" : "bg-muted text-muted-foreground")}>
            {isEmpty ? <Tags className="size-6" strokeWidth={1.5} aria-hidden="true" /> : <SearchX className="size-6" strokeWidth={1.5} aria-hidden="true" />}
          </span>
          <h3 className="max-w-full break-words text-base font-semibold tracking-tight">{isEmpty ? "Make room for your first category" : "No matching categories"}</h3>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">{isEmpty ? "Add a category to start giving your transactions a little more clarity." : "Try a different name or clear your search to see all categories."}</p>
          {isEmpty ? (
            <Button className="mt-6 rounded-xl" onClick={onAddNew}><Plus className="mr-2 size-4" aria-hidden="true" />Add your first category</Button>
          ) : (
            <Button variant="outline" className="mt-6 rounded-xl" onClick={() => table.getColumn("name")?.setFilterValue("")}>Clear search</Button>
          )}
        </div>
      ) : (
        <>
          <Table className="table-fixed">
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} className="border-border/70 bg-muted/30 hover:bg-muted/30">
                  {headerGroup.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      aria-sort={header.column.getIsSorted() === "asc" ? "ascending" : header.column.getIsSorted() === "desc" ? "descending" : undefined}
                      className={cn("h-11 px-3", header.column.id === "select" && "w-12 pl-5 sm:w-14 sm:pl-6", header.column.id === "actions" && "w-14 pr-5 sm:w-16 sm:pr-6")}
                    >
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"} className="border-border/60 hover:bg-muted/30 data-[state=selected]:bg-accent/40">
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className={cn("px-3 py-4", cell.column.id === "select" && "pl-5 sm:pl-6", cell.column.id === "actions" && "pr-5 text-right sm:pr-6")}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 px-5 py-4 sm:px-6">
            <p className="text-xs tabular-nums text-muted-foreground">Showing {rangeStart}–{rangeEnd} of {filteredCount}</p>
            <div className="flex items-center gap-3">
              <span className="text-xs tabular-nums text-muted-foreground">Page {pageIndex + 1} of {Math.max(table.getPageCount(), 1)}</span>
              <div className="flex gap-1.5">
                <Button variant="outline" size="icon" aria-label="Previous page" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()} className="size-8 rounded-lg"><ChevronLeft className="size-3.5" aria-hidden="true" /></Button>
                <Button variant="outline" size="icon" aria-label="Next page" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()} className="size-8 rounded-lg"><ChevronRight className="size-3.5" aria-hidden="true" /></Button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export function CategoriesTableSkeleton() {
  return (
    <div role="status" aria-label="Loading categories">
      <div className="flex items-center justify-between gap-4 border-b border-border/70 px-5 py-4 sm:px-6">
        <Skeleton className="h-10 w-full max-w-xs rounded-xl" />
        <Skeleton className="hidden h-3 w-20 sm:block" />
      </div>
      <div className="flex h-11 items-center gap-5 border-b border-border/70 bg-muted/30 px-5 sm:px-6"><Skeleton className="size-4 rounded" /><Skeleton className="h-3 w-24" /></div>
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 border-b border-border/60 px-5 py-4 last:border-0 sm:px-6">
          <Skeleton className="size-4 shrink-0 rounded" />
          <Skeleton className="size-9 shrink-0 rounded-xl" />
          <Skeleton className={`h-4 ${index % 2 === 0 ? "w-28" : "w-36"}`} />
          <Skeleton className="ml-auto size-8 shrink-0 rounded-lg" />
        </div>
      ))}
      <div className="flex items-center justify-between border-t border-border/70 px-5 py-4 sm:px-6"><Skeleton className="h-3 w-28" /><Skeleton className="h-8 w-28 rounded-lg" /></div>
      <span className="sr-only">Loading categories…</span>
    </div>
  );
}
