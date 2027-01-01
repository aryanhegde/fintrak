"use client";

import { Plus } from "lucide-react";
import { usePathname } from "next/navigation";
import { useQuickAdd } from "@/features/transactions/hooks/use-quick-add";
import { Button } from "@/components/ui/button";

export const AddExpenseButton = () => {
  const { onOpen } = useQuickAdd();
  return (
    <Button onClick={onOpen} className="h-10 gap-2 rounded-xl px-4 text-[13px] shadow-sm">
      <Plus className="size-4" aria-hidden="true" />
      Add expense
    </Button>
  );
};

export const QuickAddButton = () => {
  const pathname = usePathname();
  const { onOpen } = useQuickAdd();
  return (
    <Button onClick={onOpen} size="icon" aria-label="Quick add expense"
      className={`fixed bottom-5 right-5 z-40 size-12 rounded-2xl shadow-lg shadow-primary/20 sm:bottom-6 sm:right-6 ${pathname === "/" ? "lg:hidden" : ""}`}>
      <Plus className="size-5" aria-hidden="true" />
    </Button>
  );
};
