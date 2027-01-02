import { describe, it, expect } from "vitest";
import { spendingReport } from "../spending";
const labels = [
  { id: "f", name: "Food" },
  { id: "t", name: "Tea Break", parentId: "f" },
  { id: "s", name: "Snacks", parentId: "f" },
  { id: "g", name: "Groceries" },
];
describe("daily spending", () => {
  it("counts one tea outing and only explicit amounts on a mixed order", () => {
    const report = spendingReport(
      [
        { categoryId: "t", amount: -50000, paymentMethod: "Cash" },
        {
          categoryId: null,
          amount: -500000,
          paymentMethod: "UPI",
          payee: "Zepto",
          details: [
            { categoryId: "g", amount: 300000 },
            { categoryId: "s", amount: null },
          ],
        },
      ],
      labels
    );
    expect(report.allCategories.map((c) => [c.name, c.value])).toEqual([
      ["Groceries", 300000],
      ["Unallocated", 200000],
      ["Food", 50000],
    ]);
    expect(report.merchants[0]).toMatchObject({
      value: 500000,
      count: 1,
      tags: [
        { name: "Groceries", value: 1 },
        { name: "Snacks", value: 1 },
      ],
    });
    expect(report.methods.reduce((n, m) => n + m.value, 0)).toBe(550000);
  });
  it("reconciles a complete split and direct parent spending", () => {
    const r = spendingReport(
      [
        { categoryId: "f", amount: -20 },
        {
          categoryId: null,
          amount: -50,
          details: [
            { categoryId: "s", amount: 30 },
            { categoryId: "g", amount: 20 },
          ],
        },
      ],
      labels
    );
    expect(r.allCategories[0]).toEqual({
      name: "Food",
      value: 50,
      children: [
        { name: "Snacks", value: 30 },
        { name: "General", value: 20 },
      ],
    });
    expect(r.allCategories.reduce((n, c) => n + c.value, 0)).toBe(70);
  });
});
