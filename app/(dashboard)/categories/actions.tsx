"use client";

import { Edit, MoreHorizontal, Trash } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDeleteCategory } from "@/features/categories/api/use-delete-category";
import { useOpenCategory } from "@/features/categories/hooks/use-open-category";
import { useConfirm } from "@/hooks/use-confirm";

type Props = {
  id: string;
  name?: string;
};

const Actions = ({ id, name }: Props) => {
  const [ConfirmDialog, confirm] = useConfirm(
    "Delete category?",
    `${name ? `You are about to delete “${name}”.` : "You are about to delete this category."} This action cannot be undone.`
  );
  const deleteMutation = useDeleteCategory(id);
  const { onOpen } = useOpenCategory();

  const handleDelete = async () => {
    const ok = await confirm();
    if (ok) deleteMutation.mutate();
  };

  return (
    <>
      <ConfirmDialog />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            aria-label={name ? `Open menu for ${name}` : "Open category menu"}
            variant="ghost"
            disabled={deleteMutation.isPending}
            className="size-8 rounded-lg p-0 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <MoreHorizontal aria-hidden="true" className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44 rounded-xl p-1.5">
          <DropdownMenuItem disabled={deleteMutation.isPending} onClick={() => onOpen(id)} className="rounded-lg px-2.5 py-2">
            <Edit className="mr-2 size-3.5" aria-hidden="true" /> Edit category
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem disabled={deleteMutation.isPending} onClick={handleDelete} className="rounded-lg px-2.5 py-2 text-destructive focus:bg-destructive/5 focus:text-destructive">
            <Trash className="mr-2 size-3.5" aria-hidden="true" /> Delete category
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};

export default Actions;
