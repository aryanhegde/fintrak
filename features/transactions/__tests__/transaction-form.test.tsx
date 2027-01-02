import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import {
  transactionAmount,
  TransactionForm,
} from "../components/transaction-form";

function renderSplit(amount: number | null) {
  return renderToStaticMarkup(
    <TransactionForm
      id="sample"
      defaultValues={{
        date: new Date(2027, 0, 2),
        amount: "-500",
        details: [
          { categoryId: "food", amount },
          { categoryId: "snacks", amount: null },
        ],
      }}
      categoryOptions={[
        { value: "food", label: "Groceries" },
        { value: "snacks", label: "Snacks" },
      ]}
      onSubmit={vi.fn()}
      onCreateCategory={vi.fn()}
    />
  );
}

describe("Transaction editor", () => {
  it("takes the sign from the transaction type and preserves milliunits", () => {
    expect(transactionAmount("1940", true)).toBe(-1940000);
    expect(transactionAmount("50.125", false)).toBe(50125);
    for (const invalid of ["", "-1", "0", "0.0001", "2147483.648"]) {
      expect(transactionAmount(invalid, true)).toBe(0);
    }
  });

  it("allows tags without amounts", () => {
    const html = renderSplit(null);
    expect(html).toContain("Amounts are optional");
    expect(html).not.toMatch(/<button[^>]*disabled=[^>]*>Save changes/);
  });

  it("offers the remaining amount without requiring a full allocation", () => {
    const html = renderSplit(350000);
    expect(html).toContain("Fill ₹150.00");
    expect(html).not.toMatch(/<button[^>]*disabled=[^>]*>Save changes/);
  });

  it("blocks saving a split above the purchase total", () => {
    const html = renderSplit(550000);
    expect(html).toContain("Over by ₹50.00");
    expect(html).toMatch(/<button[^>]*disabled=[^>]*>Save changes/);
  });
});
