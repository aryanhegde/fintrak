"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { DatePicker } from "@/components/date-picker";
import { Select } from "@/components/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  convertAmountFromMiliunits,
  convertAmountToMiliunits,
} from "@/lib/utils";
import type { BillSchedule, BillScheduleValues } from "../types";

const formSchema = z.object({
  payee: z.string().trim().min(1, "Enter a payee").max(120),
  amount: z
    .string()
    .refine(
      (value) => Number.isFinite(Number(value)) && Number(value) > 0,
      "Enter an amount greater than zero"
    ),
  accountId: z.string().min(1, "Choose an account"),
  categoryId: z.string(),
  cadence: z.enum(["weekly", "biweekly", "monthly", "yearly"]),
  nextDueDate: z.date({ message: "Choose a due date" }),
});

type FormValues = z.input<typeof formSchema>;

type Props = {
  schedule?: BillSchedule;
  accounts: { label: string; value: string }[];
  categories: { label: string; value: string }[];
  disabled?: boolean;
  onSubmit: (values: BillScheduleValues) => void;
  onCancel: () => void;
};

export function BillScheduleForm({
  schedule,
  accounts,
  categories,
  disabled,
  onSubmit,
  onCancel,
}: Props) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      payee: schedule?.payee ?? "",
      amount: schedule
        ? convertAmountFromMiliunits(schedule.amount).toFixed(2)
        : "",
      accountId:
        schedule?.accountId ?? (accounts.length === 1 ? accounts[0].value : ""),
      categoryId: schedule?.categoryId ?? "",
      cadence: schedule?.cadence ?? "monthly",
      nextDueDate: schedule?.nextDueDate ?? new Date(),
    },
  });

  const handleSubmit = (values: FormValues) => {
    onSubmit({
      payee: values.payee.trim(),
      amount: convertAmountToMiliunits(Number(values.amount)),
      accountId: values.accountId,
      categoryId: values.categoryId || null,
      cadence: values.cadence,
      nextDueDate: values.nextDueDate,
    });
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className="grid min-w-0 gap-4 sm:grid-cols-2 [&>*]:min-w-0"
      >
        <FormField
          name="payee"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Payee</FormLabel>
              <FormControl>
                <Input
                  autoComplete="off"
                  placeholder="e.g. Electricity"
                  disabled={disabled}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          name="amount"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Amount (₹)</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min="0.01"
                  step="0.01"
                  inputMode="decimal"
                  placeholder="0.00"
                  disabled={disabled}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          name="accountId"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Account</FormLabel>
              <FormControl>
                <Select
                  inputId="bill-account"
                  aria-label="Account"
                  options={accounts}
                  placeholder="Choose an account"
                  value={field.value}
                  onChange={(value) => field.onChange(value ?? "")}
                  disabled={disabled}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          name="categoryId"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category (optional)</FormLabel>
              <FormControl>
                <Select
                  inputId="bill-category"
                  aria-label="Category, optional"
                  options={[{ label: "No category", value: "" }, ...categories]}
                  placeholder="No category"
                  value={field.value}
                  onChange={(value) => field.onChange(value ?? "")}
                  disabled={disabled}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          name="cadence"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Repeats</FormLabel>
              <FormControl>
                <select
                  aria-label="Repeats"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                  disabled={disabled}
                  {...field}
                >
                  <option value="weekly">Weekly</option>
                  <option value="biweekly">Every two weeks</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          name="nextDueDate"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Next due date</FormLabel>
              <FormControl>
                <DatePicker
                  value={field.value}
                  onChange={(value) => value && field.onChange(value)}
                  disabled={disabled}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="col-span-full flex gap-2 border-t pt-4">
          <Button
            type="button"
            variant="outline"
            className="h-11 flex-1 rounded-xl"
            disabled={disabled}
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button className="h-11 flex-1 rounded-xl" disabled={disabled}>
            {schedule ? "Save schedule" : "Create schedule"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
