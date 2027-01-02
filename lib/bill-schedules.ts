import { addDays, addMonths, addYears, startOfDay } from "date-fns";

export type BillCadence = "weekly" | "biweekly" | "monthly" | "yearly";

export function billExpenseAmount(amount: number) {
  return -Math.abs(amount);
}

function clampedDate(year: number, monthIndex: number, anchorDay: number) {
  const lastDay = new Date(year, monthIndex + 1, 0).getDate();
  return new Date(year, monthIndex, Math.min(anchorDay, lastDay));
}

export function nextBillDate(
  date: Date,
  cadence: BillCadence,
  anchorMonth: number,
  anchorDay: number
): Date {
  const current = startOfDay(date);

  if (cadence === "weekly") return addDays(current, 7);
  if (cadence === "biweekly") return addDays(current, 14);

  if (cadence === "monthly") {
    const nextMonth = addMonths(current, 1);
    return clampedDate(nextMonth.getFullYear(), nextMonth.getMonth(), anchorDay);
  }

  const nextYear = addYears(current, 1);
  return clampedDate(nextYear.getFullYear(), anchorMonth - 1, anchorDay);
}

export function dueBillDates(
  nextDueDate: Date,
  cadence: BillCadence,
  today: Date,
  anchorMonth: number,
  anchorDay: number
): Date[] {
  const dueThrough = startOfDay(today);
  let dueDate = startOfDay(nextDueDate);
  const dueDates: Date[] = [];

  while (dueDate.getTime() <= dueThrough.getTime()) {
    dueDates.push(dueDate);
    dueDate = nextBillDate(dueDate, cadence, anchorMonth, anchorDay);
  }

  return dueDates;
}
