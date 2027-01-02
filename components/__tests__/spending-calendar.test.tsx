import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
vi.mock("@/features/summary/api/use-get-summary", () => ({
  getUserSummary: vi.fn(),
}));
import { CalendarGrid } from "../spending-calendar";
import { MerchantDialog } from "../merchant-dialog";

it("uses elapsed days for the peak and no-spend count", () => {
  const days = [0, 500, 1000].map((expenses, i) => ({
    date: "2027-01-0" + (i + 1),
    expenses,
  }));
  const html = renderToStaticMarkup(
    <CalendarGrid days={days} today="2027-01-02" />
  );
  expect(html).toContain("Highest spend · Sat, 2 Jan");
  expect(html).toContain("1 of 2 days with no recorded spending");
  expect(html).not.toContain("₹1,000.00");
  expect(html).toContain("grid-column-start:5");
});
it("keeps merchant details out of the page layout", () => {
  const html = renderToStaticMarkup(
    <MerchantDialog
      merchants={[
        { name: "Zepto", count: 1, value: 500000, tags: [], parts: [] },
      ]}
    />
  );
  expect(html).toContain('aria-haspopup="dialog"');
  expect(html).not.toContain("Zepto");
});
