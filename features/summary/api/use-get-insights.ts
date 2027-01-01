"use client";

import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";

import { client } from "@/lib/hono";
import { effectiveMonthRange } from "@/lib/query-range";
import { convertAmountFromMiliunits } from "@/lib/utils";

export const useGetInsights = () => {
  const params = useSearchParams();
  const { from, to } = effectiveMonthRange(
    { from: params.get("from"), to: params.get("to") },
    new Date()
  );
  const accountId = params.get("accountId") || undefined;
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const query = useQuery({
    queryKey: ["insights", { from, to, accountId, timeZone }],
    queryFn: async ({ signal }) => {
      const response = await client.api.insights.$get(
        { query: { from, to, accountId, timeZone } },
        { init: { signal } }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch insights");
      }

      const { data } = await response.json();
      return {
        ...data,
        recurring: data.recurring.map((r) => ({
          ...r,
          amount: convertAmountFromMiliunits(r.amount),
        })),
        topCategories: data.topCategories.map((cat) => ({
          ...cat,
          value: convertAmountFromMiliunits(cat.value),
        })),
      };
    },
  });

  return query;
};
