import {
  Banknote,
  Briefcase,
  Bus,
  Cigarette,
  Coffee,
  Film,
  GraduationCap,
  ShoppingBag,
  ShoppingBasket,
  Tag,
  User,
  Utensils,
  Wallet,
} from "lucide-react";

const icons: Record<string, typeof Tag> = {
  food: Utensils,
  "food & drinks": Utensils,
  travel: Bus,
  work: Briefcase,
  nicotines: Cigarette,
  cigarettes: Cigarette,
  cash: Banknote,
  wallet: Wallet,
  groceries: ShoppingBasket,
  personal: User,
  "college expenses": GraduationCap,
  entertainment: Film,
  shopping: ShoppingBag,
  tea: Coffee,
  "tea break": Coffee,
};
export function CategoryIcon({ name }: { name: string }) {
  const key = name.toLowerCase();
  const Icon = Object.hasOwn(icons, key) ? icons[key] : Tag;
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-primary">
      <Icon aria-hidden="true" strokeWidth={1.75} className="size-[18px]" />
    </span>
  );
}
