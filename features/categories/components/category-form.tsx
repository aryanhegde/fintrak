import { useId, useState } from "react";
import {
  Check,
  ChevronRight,
  CornerDownRight,
  Folder,
  Loader2,
  Search,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Category } from "@/lib/spending";

export type CategoryValues = { name: string; parentId: string | null };
type Props = {
  initialParentId?: string;
  current?: Category;
  rows: Category[];
  onSubmit: (values: CategoryValues) => void;
  onCancel: () => void;
  onDelete?: () => void;
  disabled: boolean;
};

export function CategoryForm({
  initialParentId,
  current,
  rows,
  onSubmit,
  onCancel,
  onDelete,
  disabled,
}: Props) {
  const uid = useId();
  const [name, setName] = useState(current?.name ?? "");
  const [child, setChild] = useState(!!(current?.parentId ?? initialParentId));
  const [parentId, setParentId] = useState(
    current?.parentId ?? initialParentId ?? null
  );
  const [search, setSearch] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [touched, setTouched] = useState(false);
  const parents = rows
    .filter((r) => !r.parentId && r.id !== current?.id)
    .sort((a, b) => a.name.localeCompare(b.name));
  const hasChildren = !!current && rows.some((r) => r.parentId === current.id);
  const canNest = !hasChildren && parents.length > 0;
  const matches = parents.filter((r) =>
    r.name.toLowerCase().includes(search.trim().toLowerCase())
  );
  const parent = child ? parents.find((r) => r.id === parentId) : undefined;
  const trimmed = name.trim();
  const duplicate = rows.some(
    (r) => r.id !== current?.id && r.name === trimmed
  );
  const error = duplicate
    ? "This name is already in use."
    : touched && !trimmed
      ? "Enter a category name."
      : "";
  const unchanged =
    current &&
    trimmed === current.name &&
    (parent?.id ?? null) === (current.parentId ?? null);
  const invalid = !trimmed || duplicate || (child && !parent) || unchanged;

  if (confirm && current && onDelete)
    return (
      <div className="space-y-4 px-6 pb-6">
        <h3 className="break-words font-semibold">Delete “{current.name}”?</h3>
        <p className="text-sm leading-6 text-muted-foreground">
          Your transactions will stay. This category will be removed from them.
          {hasChildren ? " Its subcategories will become main categories." : ""}
        </p>
        <div className="flex justify-end gap-2">
          <Button
            autoFocus
            variant="outline"
            className="rounded-xl"
            disabled={disabled}
            onClick={() => setConfirm(false)}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            className="rounded-xl"
            disabled={disabled}
            onClick={onDelete}
          >
            Delete category
          </Button>
        </div>
      </div>
    );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setTouched(true);
        if (!invalid && !disabled)
          onSubmit({ name: trimmed, parentId: parent?.id ?? null });
      }}
    >
      <fieldset
        disabled={disabled}
        className="min-w-0 space-y-5 px-5 pb-6 sm:px-6"
      >
        <div>
          <label htmlFor={uid} className="mb-2 block text-sm font-medium">
            Category name
          </label>
          <Input
            id={uid}
            autoFocus
            autoComplete="off"
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => setTouched(true)}
            placeholder={child ? "e.g. College commute" : "e.g. Travel"}
            aria-invalid={!!error}
            aria-describedby={error ? uid + "-error" : undefined}
            className="h-12 rounded-xl bg-white px-3.5 text-base focus-visible:border-primary focus-visible:ring-primary/10 focus-visible:ring-offset-0 sm:text-sm"
          />
          {error && (
            <p
              role="alert"
              id={uid + "-error"}
              className="mt-2 text-xs text-destructive"
            >
              {error}
            </p>
          )}
        </div>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Category type</legend>
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
            {[
              { sub: false, label: "Main category", Icon: Folder },
              { sub: true, label: "Subcategory", Icon: CornerDownRight },
            ].map(({ sub, label, Icon }) => (
              <label key={label}>
                <input
                  className="peer sr-only"
                  type="radio"
                  name="type"
                  checked={child === sub}
                  disabled={sub && !canNest}
                  onChange={() => {
                    setChild(sub);
                    setSearch("");
                  }}
                />
                <span className="flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-xs font-semibold text-muted-foreground transition peer-checked:bg-white peer-checked:text-primary peer-checked:shadow-sm peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-disabled:cursor-not-allowed peer-disabled:opacity-50 sm:text-sm">
                  <Icon
                    aria-hidden="true"
                    className="hidden size-4 min-[360px]:block"
                  />
                  {label}
                </span>
              </label>
            ))}
          </div>
          {!canNest && (
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              {hasChildren
                ? "Move its subcategories first to place this category under another."
                : "Create a main category first to group subcategories under it."}
            </p>
          )}
        </fieldset>
        {child && (
          <fieldset className="min-w-0">
            <legend className="mb-2 text-sm font-medium">
              Parent category
            </legend>
            <div className="overflow-hidden rounded-xl border">
              <div className="flex items-center gap-2 border-b px-3 text-muted-foreground">
                <Search className="size-4 shrink-0" aria-hidden="true" />
                <input
                  type="search"
                  value={search}
                  aria-label="Search main categories"
                  placeholder="Search main categories"
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      if (matches.length === 1) {
                        setParentId(matches[0].id);
                        setSearch("");
                      }
                    }
                  }}
                  className="h-11 w-full min-w-0 text-base text-foreground outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary sm:text-sm"
                />
              </div>
              <div className="max-h-40 overflow-y-auto p-1">
                {matches.map((r) => (
                  <label key={r.id} className="relative block">
                    <input
                      className="peer sr-only"
                      type="radio"
                      name="parent"
                      checked={parentId === r.id}
                      onChange={() => {
                        setParentId(r.id);
                        setSearch("");
                      }}
                    />
                    <span className="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted peer-checked:bg-accent peer-checked:font-semibold peer-checked:text-primary peer-focus-visible:ring-2 peer-focus-visible:ring-inset peer-focus-visible:ring-primary">
                      <Folder
                        aria-hidden="true"
                        className="size-4 shrink-0 opacity-70"
                      />
                      <span className="min-w-0 break-words">{r.name}</span>
                      {parentId === r.id && (
                        <Check
                          aria-hidden="true"
                          className="ml-auto size-4 shrink-0"
                        />
                      )}
                    </span>
                  </label>
                ))}
                {!matches.length && (
                  <p
                    role="status"
                    className="p-3 text-sm text-muted-foreground"
                  >
                    No matching categories.
                  </p>
                )}
              </div>
            </div>
            <div
              aria-live="polite"
              className="mt-3 flex items-center gap-2 text-xs text-muted-foreground"
            >
              {parent ? (
                <>
                  <span className="truncate">{parent.name}</span>
                  <ChevronRight
                    className="size-3 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="truncate font-semibold text-primary">
                    {trimmed || "New subcategory"}
                  </span>
                </>
              ) : (
                "Choose a main category to group this under."
              )}
            </div>
          </fieldset>
        )}
      </fieldset>
      <footer className="flex items-center justify-end gap-2 border-t bg-muted/30 px-4 py-4 sm:px-6">
        {onDelete && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Delete category"
            title="Delete category"
            className="mr-auto rounded-xl text-muted-foreground hover:bg-red-50 hover:text-destructive"
            disabled={disabled}
            onClick={() => setConfirm(true)}
          >
            <Trash2 className="size-4" />
          </Button>
        )}
        <Button
          type="button"
          variant="ghost"
          className="h-11 rounded-xl px-3"
          disabled={disabled}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className="h-11 rounded-xl px-4 shadow-sm"
          disabled={disabled || !!invalid}
        >
          {disabled && <Loader2 className="mr-2 size-4 animate-spin" />}
          {current ? "Save changes" : "Create category"}
        </Button>
      </footer>
    </form>
  );
}
