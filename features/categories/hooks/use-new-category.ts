import { create } from "zustand";

type NewCategoryState = {
  isOpen: boolean;
  parentId?: string;
  onOpen: (parentId?: string) => void;
  onClose: () => void;
};

export const useNewCategory = create<NewCategoryState>((set) => ({
  isOpen: false,
  onOpen: (parentId) => set({ isOpen: true, parentId }),
  onClose: () => set({ isOpen: false, parentId: undefined }),
}));
