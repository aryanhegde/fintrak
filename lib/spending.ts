export type Part = { categoryId: string; amount: number | null };
export type Category = { id: string; name: string; parentId?: string | null };
type Expense = {
  amount: number;
  categoryId: string | null;
  details?: Part[] | null;
  paymentMethod?: string | null;
  payee?: string | null;
};
function add(map: Map<string, number>, name: string, value: number) {
  map.set(name, (map.get(name) ?? 0) + value);
}
function sorted(map: Map<string, number>) {
  return Array.from(map, ([name, value]) => ({ name, value })).sort(
    (a, b) => b.value - a.value
  );
}
function group() {
  return {
    total: 0,
    count: 0,
    parts: new Map<string, number>(),
    tags: new Map<string, number>(),
  };
}
export function spendingReport(rows: Expense[], categories: Category[]) {
  const lookup = new Map(categories.map((c) => [c.id, c]));
  const groups = new Map<string, ReturnType<typeof group>>();
  const merchants = new Map<string, ReturnType<typeof group>>();
  const methods = new Map<string, number>();
  for (const row of rows) {
    const value = -row.amount;
    if (value <= 0) continue;
    add(methods, row.paymentMethod || "Unspecified", value);
    const name = row.payee?.trim();
    const merchant = name ? (merchants.get(name) ?? group()) : null;
    if (name && merchant) {
      merchants.set(name, merchant);
      merchant.total += value;
      merchant.count++;
    }
    function allocate(id: string | null, amount: number, fallback: string) {
      const cat = id ? lookup.get(id) : undefined;
      const parent = cat?.parentId ? lookup.get(cat.parentId) : undefined;
      const label = cat?.name ?? fallback;
      const main = parent?.name ?? label;
      if (merchant && cat) add(merchant.tags, label, 1);
      if (!amount) return;
      if (merchant) add(merchant.parts, label, amount);
      const bucket = groups.get(main) ?? group();
      groups.set(main, bucket);
      bucket.total += amount;
      add(bucket.parts, parent ? label : "General", amount);
    }
    let remaining = value;
    for (const part of row.details ?? []) {
      allocate(part.categoryId, part.amount ?? 0, "Unallocated");
      remaining -= part.amount ?? 0;
    }
    if (remaining)
      allocate(
        row.categoryId,
        remaining,
        row.details?.length || (!row.categoryId && name)
          ? "Unallocated"
          : "Uncategorized"
      );
  }
  const allCategories = Array.from(groups, ([name, g]) => ({
    name,
    value: g.total,
    ...(g.parts.size === 1 && g.parts.has("General")
      ? {}
      : { children: sorted(g.parts) }),
  })).sort((a, b) => b.value - a.value);
  return {
    allCategories,
    methods: sorted(methods),
    merchants: Array.from(merchants, ([name, g]) => ({
      name,
      value: g.total,
      count: g.count,
      parts: sorted(g.parts),
      tags: sorted(g.tags),
    })).sort((a, b) => b.value - a.value),
  };
}
