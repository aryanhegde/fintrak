/* eslint-disable react-hooks/rules-of-hooks */
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";

import { format } from "date-fns";
import { spendingTrend } from "@/lib/overview";
import { client } from "@/lib/hono";
import { effectiveMonthRange } from "@/lib/query-range";
import { convertAmountFromMiliunits } from "@/lib/utils";

export const getUserSummary = () => {
  const params = useSearchParams();
  const now = new Date();
  const { from, to } = effectiveMonthRange(
    { from: params.get("from"), to: params.get("to") },
    now
  );
  const accountId = params.get("accountId") || undefined;
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const query = useQuery({
    queryKey: ["summary", { from, to, accountId, timeZone }],
    queryFn: async ({ signal }) => {
      const response = await client.api.summary.$get(
        {
          query: { from, to, accountId, timeZone },
        },
        { init: { signal } }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch summary");
      }

      const { data } = await response.json();
      const toRupees = (day: (typeof data.days)[number]) => ({
        ...day,
        income: convertAmountFromMiliunits(day.income),
        expenses: convertAmountFromMiliunits(day.expenses),
      });
      const days = data.days.map(toRupees);
      const previousDays = data.previousDays.map(toRupees);
      return {
        ...data,
        incomeAmount: convertAmountFromMiliunits(data.incomeAmount),
        expensesAmount: convertAmountFromMiliunits(data.expensesAmount),
        remainingAmount: convertAmountFromMiliunits(data.remainingAmount),
        categories: data.categories.map((category) => ({
          ...category,
          value: convertAmountFromMiliunits(category.value),
        })),
        allCategories: data.allCategories.map((category) => ({
          ...category,
          value: convertAmountFromMiliunits(category.value),
        })),
        previousCategories: data.previousCategories.map((category) => ({
          ...category,
          value: convertAmountFromMiliunits(category.value),
        })),
        days,
        previousDays,
      };
    },
  });

  const today = format(now, "yyyy-MM-dd");
  return {
    ...query,
    from,
    to,
    today,
    accountId,
    trend: spendingTrend(
      query.data?.days ?? [],
      query.data?.previousDays ?? [],
      today
    ),
  };
};
