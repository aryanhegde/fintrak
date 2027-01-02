import { ArrowLeftRight, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogHeader,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { getUserCategories } from "@/features/categories/api/use-get-categories";
import { useCreateCategory } from "@/features/categories/api/use-create-category";
import { getUserTransaction } from "../api/use-get-transaction";
import { useCreateTransaction } from "../api/use-create-transaction";
import { useEditTransaction } from "../api/use-edit-transaction";
import { useDeleteTransaction } from "../api/use-delete-transaction";
import { TransactionForm } from "./transaction-form";

export function TransactionDialog({
  id,
  open,
  onClose,
}: {
  id?: string;
  open: boolean;
  onClose: () => void;
}) {
  const query = getUserTransaction(id);
  const categories = getUserCategories({ enabled: open });
  const createCategory = useCreateCategory();
  const create = useCreateTransaction();
  const edit = useEditTransaction(id);
  const remove = useDeleteTransaction(id);
  const busy =
    create.isPending ||
    edit.isPending ||
    remove.isPending ||
    createCategory.isPending;
  const row = id ? query.data : undefined;
  const rows = categories.data ?? [];
  const labels = new Map(rows.map((c) => [c.id, c.name]));
  const options = rows.map((c) => ({
    value: c.id,
    label: c.name,
    parent: c.parentId ? labels.get(c.parentId) : undefined,
  }));
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!value && !busy) onClose();
      }}
    >
      <DialogContent
        overlayClassName="bg-[#13271f]/[0.35] backdrop-blur-[3px]"
        className="flex max-h-[94dvh] w-[calc(100%-1.25rem)] max-w-[520px] flex-col gap-0 overflow-hidden rounded-3xl border-none bg-white p-0 shadow-2xl sm:rounded-3xl [&>button]:rounded-full [&>button]:p-2 [&>button:hover]:bg-muted"
      >
        <DialogHeader className="shrink-0 flex-row items-center gap-3 space-y-0 px-5 py-5 pr-14 text-left sm:px-6">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-primary">
            <ArrowLeftRight aria-hidden="true" className="size-[18px]" />
          </span>
          <DialogTitle className="text-xl tracking-tight">
            {id ? "Edit transaction" : "New transaction"}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Set the amount, date and category. Expenses can include multiple
            categories.
          </DialogDescription>
        </DialogHeader>
        {(id && query.isLoading) || categories.isLoading ? (
          <div role="status" className="grid h-48 place-items-center">
            <Loader2
              className="size-5 animate-spin text-primary"
              aria-label="Loading transaction"
            />
          </div>
        ) : (id && !row) || !categories.data ? (
          <div role="alert" className="space-y-3 p-6 text-sm">
            <p>Couldn’t load the transaction details.</p>
            <Button
              variant="outline"
              onClick={() => {
                if (id) void query.refetch();
                void categories.refetch();
              }}
            >
              Try again
            </Button>
          </div>
        ) : (
          <TransactionForm
            key={id ?? "new"}
            id={id}
            disabled={busy}
            onCancel={onClose}
            defaultValues={
              row
                ? {
                    date: new Date(row.date),
                    amount: String(row.amount),
                    categoryId: row.categoryId,
                    paymentMethod: row.paymentMethod,
                    details: row.details,
                    payee: row.payee ?? "",
                    notes: row.notes,
                  }
                : { date: new Date(), amount: "", paymentMethod: "UPI" }
            }
            categoryOptions={options}
            onCreateCategory={(name, select) =>
              createCategory.mutate(
                { name },
                {
                  onSuccess: (result) => {
                    if ("data" in result) select(result.data.id);
                  },
                }
              )
            }
            onDelete={
              id
                ? () => remove.mutate(undefined, { onSuccess: onClose })
                : undefined
            }
            onSubmit={(values) => {
              if (id && row)
                edit.mutate(
                  { ...values, accountId: row.accountId },
                  { onSuccess: onClose }
                );
              else if (!id) create.mutate(values, { onSuccess: onClose });
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
