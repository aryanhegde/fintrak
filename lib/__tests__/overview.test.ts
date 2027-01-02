import { describe, it, expect } from "vitest";
import { localDays, spendingTrend } from "../overview";

describe("Overview calendar", () => {
  it("groups payments by local date, even across UTC midnight", () => {
    const rows = [
      "2026-12-31T19:00:00Z",
      "2027-01-01T02:30:00Z",
      "2027-01-03T09:00:00Z",
    ].map((date) => ({ date: new Date(date), expenses: 50, income: 0 }));
    const days = localDays(rows, "2027-01-01", "2027-01-03", "Asia/Kolkata");
    expect(days.map((d) => d.expenses)).toEqual([100, 0, 50]);
    const previous = [10, 30, 180].map((expenses, i) => ({
      date: "2026-12-0" + (i + 1),
      expenses,
    }));
    const result = spendingTrend(days, previous, "2027-01-02");
    expect(result).toMatchObject({
      spent: 100,
      average: 50,
      prior: 40,
      partial: true,
    });
    expect(result.points).toHaveLength(2);
  });
  it("keeps the last day of a longer previous month without inventing current spending", () => {
    const result = spendingTrend(
      [{ date: "2027-02-28", expenses: 20 }],
      [
        { date: "2027-01-28", expenses: 10 },
        { date: "2027-01-29", expenses: 5 },
      ],
      "2027-03-01"
    );
    expect(result.points[1]).toMatchObject({ current: null, previous: 15 });
  });
});
