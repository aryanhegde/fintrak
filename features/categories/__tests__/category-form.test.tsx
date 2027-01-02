import { renderToStaticMarkup } from "react-dom/server";
import { it, expect, vi } from "vitest";
import { CategoryForm } from "../components/category-form";

const travel = { id: "travel", name: "Travel", parentId: null };
const college = { id: "college", name: "College", parentId: "travel" };
const props = {
  rows: [travel, college],
  onSubmit: vi.fn(),
  onCancel: vi.fn(),
  disabled: false,
};

it("starts with a simple main category and no parent picker", () => {
  const html = renderToStaticMarkup(<CategoryForm {...props} />);
  expect(html).toContain("Create category");
  expect(html).not.toContain("Search main categories");
  expect(html).not.toContain("Delete category");
});

it("shows the selected parent and excludes nested categories when editing", () => {
  const html = renderToStaticMarkup(
    <CategoryForm {...props} current={college} onDelete={vi.fn()} />
  );
  expect(html).toContain('value="College"');
  expect(html).toContain("Search main categories");
  expect(html.match(/name="parent"/g)).toHaveLength(1);
  expect(html).toContain("Travel");
  expect(html).toContain("Delete category");
  expect(html).toContain("Save changes");
});

it("explains why a category containing children cannot be nested", () => {
  const html = renderToStaticMarkup(
    <CategoryForm {...props} current={travel} />
  );
  expect(html).toContain("Move its subcategories first");
});

it("preselects Travel for a subcategory added from its row", () => {
  const html = renderToStaticMarkup(
    <CategoryForm {...props} initialParentId="travel" />
  );
  expect(html).toContain("Search main categories");
  expect(html).toContain("New subcategory");
  expect(html).toMatch(/name="parent"[^>]*checked|checked[^>]*name="parent"/);
});
