import { Loader2, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getUserCategories } from "../api/use-get-categories";
import { CategoryForm, type CategoryValues } from "./category-form";

type Props = {
  initialParentId?: string;
  open: boolean;
  id?: string;
  busy: boolean;
  onClose: () => void;
  onSave: (values: CategoryValues) => void;
  onDelete?: () => void;
};

export function CategoryDialog({
  open,
  id,
  busy,
  onClose,
  initialParentId,
  onSave,
  onDelete,
}: Props) {
  const query = getUserCategories({ enabled: open });
  const current = query.data?.find((item) => item.id === id);
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!value && !busy) onClose();
      }}
    >
      <DialogContent
        overlayClassName="bg-[#13271f]/[0.35] backdrop-blur-[3px]"
        className="max-h-[92dvh] w-[calc(100%-2rem)] max-w-[450px] grid-cols-1 gap-0 overflow-y-auto rounded-3xl border-none bg-white p-0 shadow-2xl sm:rounded-3xl [&>button]:rounded-full [&>button]:p-2 [&>button:hover]:bg-muted"
      >
        <DialogHeader className="flex-row items-center gap-3 space-y-0 px-5 pb-5 pt-6 text-left sm:px-6">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-primary">
            <Tag className="size-5" aria-hidden="true" />
          </span>
          <DialogTitle className="text-xl tracking-tight">
            {id
              ? "Edit category"
              : initialParentId
                ? "New subcategory"
                : "New category"}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Choose a name and where this category belongs in your spending
            breakdown.
          </DialogDescription>
        </DialogHeader>
        {query.isLoading ? (
          <div className="grid h-40 place-items-center" role="status">
            <Loader2
              aria-label="Loading categories"
              className="size-5 animate-spin text-primary"
            />
          </div>
        ) : !query.data || (id && !current) ? (
          <div role="alert" className="space-y-4 p-6 text-sm">
            Couldn’t load category details.
            <Button
              className="block"
              variant="outline"
              onClick={() => void query.refetch()}
            >
              Try again
            </Button>
          </div>
        ) : (
          <CategoryForm
            key={id ?? "new"}
            current={current}
            initialParentId={initialParentId}
            rows={query.data}
            disabled={busy}
            onSubmit={onSave}
            onDelete={onDelete}
            onCancel={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
