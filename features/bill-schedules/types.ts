import type { BillCadence } from "@/lib/bill-schedules";

export type BillSchedule = {
  id: string;
  payee: string;
  amount: number;
  accountId: string;
  categoryId: string | null;
  cadence: BillCadence;
  nextDueDate: Date;
  pausedAt: Date | null;
};

export type BillOccurrenceDraft = {
  id: string;
  scheduleId: string;
  occurrenceDate: Date;
  payee: string;
  amount: number;
  accountId: string;
  categoryId: string | null;
};

export type BillScheduleValues = {
  payee: string;
  amount: number;
  accountId: string;
  categoryId: string | null;
  cadence: BillCadence;
  nextDueDate: Date;
};

export type BillOccurrenceEditValues = {
  payee: string;
  amount: number;
  accountId: string;
  categoryId: string | null;
  date: Date;
};
