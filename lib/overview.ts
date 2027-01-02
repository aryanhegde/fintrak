import { eachDayOfInterval, format, parseISO } from "date-fns";

type Day = { date: Date; income: number; expenses: number };

export function localDays(
  rows: Day[],
  from: string,
  to: string,
  timeZone?: string
) {
  if (!rows.length) return [];
  const key = new Intl.DateTimeFormat("sv-SE", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const totals = new Map<string, { income: number; expenses: number }>();
  for (const row of rows) {
    const date = key.format(row.date);
    const old = totals.get(date) ?? { income: 0, expenses: 0 };
    totals.set(date, {
      income: old.income + row.income,
      expenses: old.expenses + row.expenses,
    });
  }
  return eachDayOfInterval({ start: parseISO(from), end: parseISO(to) }).map(
    (day) => {
      const date = format(day, "yyyy-MM-dd");
      return { date, ...(totals.get(date) ?? { income: 0, expenses: 0 }) };
    }
  );
}

type SpendDay = { date: string; expenses: number };
export function spendingTrend(
  current: SpendDay[],
  previous: SpendDay[],
  today: string
) {
  const elapsed = current.filter((d) => d.date <= today);
  const partial = elapsed.length < current.length;
  const baseline = partial ? previous.slice(0, elapsed.length) : previous;
  let spent = 0,
    prior = 0;
  const points = Array.from(
    { length: Math.max(elapsed.length, baseline.length) },
    (_, i) => {
      spent += elapsed[i]?.expenses ?? 0;
      prior += baseline[i]?.expenses ?? 0;
      return {
        date: elapsed[i]?.date,
        previousDate: baseline[i]?.date,
        current: elapsed[i] ? spent : null,
        previous: baseline[i] ? prior : null,
      };
    }
  );
  return {
    points,
    priorStart: baseline[0]?.date,
    priorEnd: baseline[baseline.length - 1]?.date,
    spent,
    prior,
    partial,
    average: elapsed.length ? spent / elapsed.length : 0,
  };
}
