import { useCreateCategory } from "../api/use-create-category";
import { useNewCategory } from "../hooks/use-new-category";
import { CategoryDialog } from "./category-dialog";

export const NewCategorySheet = () => {
  const { isOpen, onClose, parentId } = useNewCategory();
  const create = useCreateCategory();
  return (
    <CategoryDialog
      open={isOpen}
      initialParentId={parentId}
      onClose={onClose}
      busy={create.isPending}
      onSave={(values) => create.mutate(values, { onSuccess: onClose })}
    />
  );
};
