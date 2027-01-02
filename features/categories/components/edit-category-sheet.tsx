import { useOpenCategory } from "../hooks/use-open-category";
import { useEditCategory } from "../api/use-edit-category";
import { useDeleteCategory } from "../api/use-delete-category";
import { CategoryDialog } from "./category-dialog";

export const EditCategorySheet = () => {
  const { id, isOpen, onClose } = useOpenCategory();
  const edit = useEditCategory(id);
  const remove = useDeleteCategory(id);
  return (
    <CategoryDialog
      id={id}
      open={isOpen}
      onClose={onClose}
      busy={edit.isPending || remove.isPending}
      onSave={(values) => edit.mutate(values, { onSuccess: onClose })}
      onDelete={() => remove.mutate(undefined, { onSuccess: onClose })}
    />
  );
};
