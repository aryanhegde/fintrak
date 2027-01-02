export const dailyCategories: Record<string, string[]> = {
  "Food & Drinks": [
    "Tea Break",
    "Snacks",
    "Chocolates",
    "Eating Out",
    "Canteen",
  ],
  Travel: ["College", "Home", "Going Out", "Other Travel"],
  Groceries: ["Essentials", "Fruits", "Dairy", "Household"],
  Personal: ["Cigarettes", "Grooming", "Clothing"],
  "College Expenses": ["Stationery", "Printing", "Fees", "Books"],
  Entertainment: ["Movies", "Games", "Subscriptions"],
  Shopping: ["Electronics", "Accessories"],
};

type Row = { id: string; name: string; parentId?: string | null };
export function dailyGroups(rows: Row[]) {
  const normalize = (name: string) => name.trim().toLowerCase();
  const byName = new Map(rows.map((row) => [normalize(row.name), row]));
  return Object.entries(dailyCategories).flatMap(([key, names]) => {
    const parent =
      byName.get(normalize(key)) ??
      (key === "Food & Drinks" ? byName.get("food") : undefined);
    const children = names.filter((name) => !byName.has(normalize(name)));
    if (parent?.parentId || !children.length) return [];
    return [{ key, name: parent?.name ?? key, parentId: parent?.id, children }];
  });
}

export function categoryGroups(rows: Row[], search: string) {
  const term = search.trim().toLowerCase();
  const match = (row: Row) => row.name.toLowerCase().includes(term);
  const nested = new Map<string, Row[]>();
  const sorted = [...rows].sort((a, b) => a.name.localeCompare(b.name));
  for (const row of sorted) {
    if (!row.parentId) continue;
    const list = nested.get(row.parentId) ?? [];
    list.push(row);
    nested.set(row.parentId, list);
  }
  return sorted
    .filter((r) => !r.parentId)
    .flatMap((row) => {
      const children = nested.get(row.id) ?? [];
      const visible = match(row) ? children : children.filter(match);
      return match(row) || visible.length ? [{ row, children: visible }] : [];
    });
}
