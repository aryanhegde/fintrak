import { describe, expect, it } from "vitest";

import { billExpenseAmount, dueBillDates, nextBillDate } from "@/lib/bill-schedules";

const date = (year: number, month: number, day: number) =>
  new Date(year, month - 1, day);

describe("billExpenseAmount", () => {
  it("persists scheduled bills using the app's negative expense convention", () => {
    expect(billExpenseAmount(12500)).toBe(-12500);
    expect(billExpenseAmount(-12500)).toBe(-12500);
  });
});

describe("nextBillDate", () => {
  it("advances weekly and biweekly dates by calendar days", () => {
    expect(nextBillDate(date(2027, 1, 2), "weekly", 1, 2)).toEqual(date(2027, 1, 9));
    expect(nextBillDate(date(2027, 1, 2), "biweekly", 1, 2)).toEqual(date(2027, 1, 16));
  });

  it("preserves the intended day through short months", () => {
    const first = date(2027, 1, 31);
    const february = nextBillDate(first, "monthly", 1, 31);
    expect(february).toEqual(date(2027, 2, 28));
    expect(nextBillDate(february, "monthly", 1, 31)).toEqual(date(2027, 3, 31));
  });

  it("clamps yearly leap-day dates in non-leap years", () => {
    expect(nextBillDate(date(2024, 2, 29), "yearly", 2, 29)).toEqual(date(2025, 2, 28));
    expect(nextBillDate(date(2025, 2, 28), "yearly", 2, 29)).toEqual(date(2026, 2, 28));
    expect(nextBillDate(date(2027, 2, 28), "yearly", 2, 29)).toEqual(date(2028, 2, 29));
  });
});

describe("dueBillDates", () => {
  it("returns every due date through today and none after today", () => {
    expect(dueBillDates(date(2027, 1, 31), "monthly", date(2027, 3, 31), 1, 31)).toEqual([
      date(2027, 1, 31),
      date(2027, 2, 28),
      date(2027, 3, 31),
    ]);
    expect(dueBillDates(date(2027, 4, 30), "monthly", date(2027, 3, 31), 4, 30)).toEqual([]);
  });

  it("does not duplicate dates when a clamped month is followed by a long month", () => {
    const dates = dueBillDates(date(2027, 2, 28), "monthly", date(2027, 3, 31), 1, 31);
    expect(dates).toEqual([date(2027, 2, 28), date(2027, 3, 31)]);
    expect(new Set(dates.map((item) => item.toDateString())).size).toBe(dates.length);
  });
});
