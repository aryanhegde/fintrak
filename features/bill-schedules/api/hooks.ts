"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { toast } from "sonner";

import { client } from "@/lib/hono";
import { parseApiResponse } from "@/lib/api-response";
import type {
  BillOccurrenceDraft,
  BillOccurrenceEditValues,
  BillSchedule,
  BillScheduleValues,
} from "../types";

type BillSchedulesResponse = {
  data: {
    schedules: Array<Omit<BillSchedule, "nextDueDate" | "pausedAt"> & {
      nextDueDate: string;
      pausedAt: string | null;
    }>;
    drafts: Array<Omit<BillOccurrenceDraft, "occurrenceDate"> & {
      occurrenceDate: string;
    }>;
  };
};

function localDate(value: string) {
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  return new Date(year, month - 1, day);
}

function dateOnly(value: Date) {
  return format(value, "yyyy-MM-dd");
}

function normalizeResponse(response: BillSchedulesResponse) {
  return {
    schedules: response.data.schedules.map((schedule) => ({
      ...schedule,
      nextDueDate: localDate(schedule.nextDueDate),
      pausedAt: schedule.pausedAt ? new Date(schedule.pausedAt) : null,
    })),
    drafts: response.data.drafts.map((draft) => ({
      ...draft,
      occurrenceDate: localDate(draft.occurrenceDate),
    })),
  };
}

export function useGetBillSchedules() {
  return useQuery({
    queryKey: ["bill-schedules"],
    queryFn: async () => {
      const response = await client.api["bill-schedules"].$get();
      return normalizeResponse(
        await parseApiResponse<BillSchedulesResponse>(response)
      );
    },
  });
}

function useBillScheduleMutation<TVariables>(
  mutationFn: (variables: TVariables) => Promise<unknown>,
  successMessage: string,
  errorMessage: string
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      toast.success(successMessage);
      queryClient.invalidateQueries({ queryKey: ["bill-schedules"] });
    },
    onError: () => toast.error(errorMessage),
  });
}

export function useCreateBillSchedule() {
  return useBillScheduleMutation<BillScheduleValues>(async (json) => {
    const response = await client.api["bill-schedules"].$post({
      json: { ...json, nextDueDate: dateOnly(json.nextDueDate) },
    });
    return parseApiResponse(response);
  }, "Bill schedule created", "Couldn’t create bill schedule");
}

export function useEditBillSchedule(id: string) {
  return useBillScheduleMutation<BillScheduleValues>(async (json) => {
    const response = await client.api["bill-schedules"][":id"].$patch({
      param: { id },
      json: { ...json, nextDueDate: dateOnly(json.nextDueDate) },
    });
    return parseApiResponse(response);
  }, "Bill schedule updated", "Couldn’t update bill schedule");
}

export function useBillScheduleAction() {
  const pause = useBillScheduleMutation<string>(async (id) => {
    const response = await client.api["bill-schedules"][":id"].pause.$post({
      param: { id },
    });
    return parseApiResponse(response);
  }, "Bill schedule paused", "Couldn’t pause bill schedule");
  const resume = useBillScheduleMutation<string>(async (id) => {
    const response = await client.api["bill-schedules"][":id"].resume.$post({
      param: { id },
    });
    return parseApiResponse(response);
  }, "Bill schedule resumed", "Couldn’t resume bill schedule");
  const archive = useBillScheduleMutation<string>(async (id) => {
    const response = await client.api["bill-schedules"][":id"].$delete({
      param: { id },
    });
    return parseApiResponse(response);
  }, "Bill schedule deleted", "Couldn’t delete bill schedule");
  return { pause, resume, archive };
}

export function useBillOccurrenceAction() {
  const queryClient = useQueryClient();
  const save = useMutation({
    mutationFn: async ({ id, values }: { id: string; values: BillOccurrenceEditValues }) => {
      const response = await client.api["bill-schedules"].occurrences[":id"].save.$post({
        param: { id },
        json: { ...values, date: dateOnly(values.date) },
      });
      return parseApiResponse(response);
    },
    onSuccess: () => {
      toast.success("Transaction created");
      queryClient.invalidateQueries({ queryKey: ["bill-schedules"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      queryClient.invalidateQueries({ queryKey: ["summary"] });
      queryClient.invalidateQueries({ queryKey: ["insights"] });
    },
    onError: () => toast.error("Couldn’t save bill draft"),
  });
  const skip = useMutation({
    mutationFn: async (id: string) => {
      const response = await client.api["bill-schedules"].occurrences[":id"].skip.$post({
        param: { id },
      });
      return parseApiResponse(response);
    },
    onSuccess: () => {
      toast.success("Bill skipped");
      queryClient.invalidateQueries({ queryKey: ["bill-schedules"] });
    },
    onError: () => toast.error("Couldn’t skip bill"),
  });
  return { save, skip };
}
