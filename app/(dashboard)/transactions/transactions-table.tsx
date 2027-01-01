"use client";

import * as React from "react";

import {
  ColumnDef,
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
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  ReceiptText,
  Search,
  SearchX,
  Trash2,
  X,
} from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useConfirm } from "@/hooks/use-confirm";
import { cn } from "@/lib/utils";

const PAGE_SIZES = [10, 25, 50];

interface TransactionsTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  filterKey: string;
  onDelete: (rows: Row<TData>[]) => void;
  disabled?: boolean;
  onAddNew?: () => void;
}

export function TransactionsTable<TData, TValue>({
  columns,
  data,
  filterKey,
  onDelete,
  disabled,
  onAddNew,
}: TransactionsTableProps<TData, TValue>) {
  const [ConfirmDialog, confirm] = useConfirm(
    "Are you sure?",
    "You are about to perform a bulk delete."
  );

  const [sorting, setSorting] = React.useState<SortingState>([
    { id: "date", desc: true },
  ]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );
  const [rowSelection, setRowSelection] = React.useState({});

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onColumnFiltersChange: setColumnFilters,
    getFilteredRowModel: getFilteredRowModel(),
    onRowSelectionChange: setRowSelection,
    state: { sorting, columnFilters, rowSelection },
  });

  const searchQuery =
    (table.getColumn(filterKey)?.getFilterValue() as string) ?? "";
  const selectedRows = table.getFilteredSelectedRowModel().rows;
  const filteredCount = table.getFilteredRowModel().rows.length;
  const { pageIndex, pageSize } = table.getState().pagination;
  const rangeStart = filteredCount === 0 ? 0 : pageIndex * pageSize + 1;
  const rangeEnd = Math.min((pageIndex + 1) * pageSize, filteredCount);

  const isEmpty = data.length === 0;
  const isSearchMiss = !isEmpty && filteredCount === 0;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-white shadow-sm">
      <ConfirmDialog />

      <div className="flex flex-col gap-4 border-b border-border/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-[15px] font-semibold tracking-tight">Transaction history</h2>
            <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium tabular-nums text-muted-foreground" aria-label={`${filteredCount} transactions`}>
              {filteredCount}
            </span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Every payment, all in one place.</p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            placeholder="Search by payee…"
            aria-label="Search transactions by payee"
            value={searchQuery}
            onChange={(event) =>
              table.getColumn(filterKey)?.setFilterValue(event.target.value)
            }
            className="h-10 rounded-xl border-border bg-muted/40 pl-9 pr-9 text-sm placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:ring-offset-0"
          />
          {searchQuery && (
            <button type="button" aria-label="Clear search" onClick={() => table.getColumn(filterKey)?.setFilterValue("")} className="absolute right-1 top-1 flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <X className="size-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {isEmpty || isSearchMiss ? (
        <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
          <div
            className={cn(
              "mb-4 flex size-14 items-center justify-center rounded-2xl",
              isSearchMiss ? "bg-slate-100" : "bg-emerald-50"
            )}
          >
            {isSearchMiss ? (
              <SearchX className="size-7 text-muted-foreground" />
            ) : (
              <ReceiptText className="size-7 text-emerald-600" />
            )}
          </div>
          <h3 className="text-base font-semibold text-foreground">
            {isSearchMiss ? `No matches for “${searchQuery}”` : "No transactions in this period"}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            {isSearchMiss
              ? "Try a different payee or clear the search."
              : "Try another date range or account, or add a transaction to get started."}
          </p>
          {isSearchMiss ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => table.getColumn(filterKey)?.setFilterValue("")}
              className="mt-5 rounded-lg text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700"
            >
              Clear search
            </Button>
          ) : (
            onAddNew && (
              <Button
                size="sm"
                onClick={onAddNew}
                className="mt-5 rounded-xl bg-primary text-primary-foreground shadow-sm hover:bg-primary/90"
              >
                <Plus className="mr-2 size-4" />
                Add transaction
              </Button>
            )
          )}
        </div>
      ) : (
        <>
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow
                  key={headerGroup.id}
                  className="border-b border-border/70 bg-muted/40 hover:bg-muted/40"
                >
                  {headerGroup.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      aria-sort={header.column.getIsSorted() === "asc" ? "ascending" : header.column.getIsSorted() === "desc" ? "descending" : undefined}
                      className={cn(
                        "h-11 px-3 first:pl-4 last:pr-4 sm:px-4 sm:first:pl-5 sm:last:pr-5",
                        header.column.columnDef.meta?.headerClassName
                      )}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className="group border-b border-border/70 transition-colors last:border-0 hover:bg-muted/60 data-[state=selected]:bg-emerald-50/40"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={cn(
                        "px-2 py-4 first:pl-4 last:pr-4 sm:px-4 sm:first:pl-5 sm:last:pr-5",
                        cell.column.columnDef.meta?.cellClassName
                      )}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="flex flex-wrap items-center gap-3 border-t border-border/70 px-5 py-3.5">
            <p className="whitespace-nowrap text-xs tabular-nums text-muted-foreground">
              Showing {rangeStart}–{rangeEnd} of {filteredCount}
            </p>
            <div className="ml-auto flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  Rows
                </span>
                <Select
                  value={String(pageSize)}
                  onValueChange={(value) => table.setPageSize(Number(value))}
                >
                  <SelectTrigger aria-label="Rows per page" className="h-8 w-[68px] rounded-lg border-border text-xs focus:ring-emerald-500/30">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PAGE_SIZES.map((size) => (
                      <SelectItem key={size} value={String(size)} className="text-xs">
                        {size}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <p className="hidden whitespace-nowrap text-xs tabular-nums text-muted-foreground sm:block">
                Page {pageIndex + 1} of {Math.max(table.getPageCount(), 1)}
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Previous page"
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                  className="flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
                >
                  <ChevronLeft className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next page"
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                  className="flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {selectedRows.length > 0 && (
        <div className="absolute inset-x-0 bottom-16 z-10 mx-auto flex w-fit items-center rounded-full bg-foreground py-1.5 pl-4 pr-1.5 text-white shadow-xl shadow-primary/20 duration-200 animate-in fade-in slide-in-from-bottom-2">
          <span className="whitespace-nowrap text-sm font-medium tabular-nums">
            {selectedRows.length} selected
          </span>
          <span className="mx-3 h-4 w-px bg-white/20" />
          <button
            type="button"
            disabled={disabled}
            onClick={async () => {
              const ok = await confirm();

              if (ok) {
                onDelete(selectedRows);
                table.resetRowSelection();
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium text-rose-300 transition-colors hover:bg-white/10 disabled:opacity-50"
          >
            <Trash2 className="size-3.5" />
            Delete
          </button>
          <button
            type="button"
            aria-label="Clear selection"
            onClick={() => table.resetRowSelection()}
            className="rounded-full p-1.5 transition-colors hover:bg-white/10"
          >
            <X className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export const TransactionsTableSkeleton = () => {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm" role="status" aria-label="Loading transaction history">
      <div className="flex flex-col justify-between gap-4 border-b border-border/70 p-5 sm:flex-row sm:items-center sm:px-6">
        <div className="space-y-2"><Skeleton className="h-4 w-44" /><Skeleton className="h-3 w-48" /></div>
        <Skeleton className="h-10 w-full rounded-xl sm:w-64" />
      </div>
      {Array.from({ length: 8 }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-4 border-b border-border/70 px-5 py-[15px] last:border-0"
        >
          <Skeleton className="size-9 shrink-0 rounded-full" />
          <Skeleton className="h-4 w-1/4" />
          <Skeleton className="hidden h-4 w-24 md:block" />
          <Skeleton className="hidden h-4 w-20 lg:block" />
          <Skeleton className="ml-auto h-4 w-24" />
        </div>
      ))}
      <div className="flex items-center justify-between border-t border-border/70 px-5 py-3.5">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-8 w-40 rounded-lg" />
      </div>
    </div>
  );
};
