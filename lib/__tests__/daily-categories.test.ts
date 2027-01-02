import { it, expect } from "vitest";
import { dailyGroups, categoryGroups } from "../daily-categories";

const food = { name: "Food", id: "f" };
const travel = { name: "Travel", id: "t" };
const home = { name: "Home", id: "h", parentId: "t" };
const college = { name: "College", id: "c", parentId: "t" };
const rows = [food, travel, home, college];

it("shows the matching child in context and expands all children for a parent match", () => {
  expect(categoryGroups(rows, " college ")).toEqual([
    { row: travel, children: [college] },
  ]);
  expect(categoryGroups(rows, "TRAVEL")).toEqual([
    { row: travel, children: [college, home] },
  ]);
});
it("uses Food and skips existing categories wherever they live", () => {
  const groups = dailyGroups([
    ...rows,
    { id: "x", name: "snacks" },
    { id: "y", name: "Tea Break", parentId: "t" },
  ]);
  expect(groups.find((g) => g.key === "Food & Drinks")).toEqual({
    key: "Food & Drinks",
    name: "Food",
    parentId: "f",
    children: ["Chocolates", "Eating Out", "Canteen"],
  });
  expect(groups.find((g) => g.key === "Travel")?.children).toEqual([
    "Going Out",
    "Other Travel",
  ]);
});
it("never offers a third level or an already complete group", () => {
  expect(
    dailyGroups([{ ...travel, parentId: "f" }, food]).some(
      (g) => g.key === "Travel"
    )
  ).toBe(false);
  expect(
    dailyGroups([
      ...rows,
      { name: "Going Out", id: "a" },
      { name: "Other Travel", id: "b" },
    ]).some((g) => g.key === "Travel")
  ).toBe(false);
});
