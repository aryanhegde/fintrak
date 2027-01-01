import { zValidator } from "@hono/zod-validator";
import { format, isValid, parse, startOfDay, subDays } from "date-fns";
import { z } from "zod";

export {
  accountNameSchema,
  categoryNameSchema,
  notesSchema,
  payeeSchema,
} from "@/lib/validation";

export const isoDateSchema = z.string().refine((value) => {
  const date = parse(value, "yyyy-MM-dd", new Date(0));
  return isValid(date) && format(date, "yyyy-MM-dd") === value;
}, "Expected a valid yyyy-MM-dd date");

const rawDateRangeQuerySchema = z.object({
  from: isoDateSchema.optional(),
  to: isoDateSchema.optional(),
  accountId: z.string().trim().min(1).optional(),
  timeZone: z.string().optional(),
}).superRefine((query, context) => {
  if (!query.timeZone) return;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: query.timeZone });
  } catch {
    context.addIssue({
      code: "custom",
      path: ["timeZone"],
      message: "Expected a valid IANA time zone",
    });
  }
});

type DateRangeQuery = z.infer<typeof rawDateRangeQuerySchema>;

function startOfDayInTimeZone(date: string, timeZone: string) {
  const [year, month, day] = date.split("-").map(Number);
  const targetWallTime = Date.UTC(year, month - 1, day);
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });

  let timestamp = targetWallTime;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const parts = Object.fromEntries(
      formatter.formatToParts(new Date(timestamp)).map(({ type, value }) => [
        type,
        value,
      ])
    );
    const observedWallTime = Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      Number(parts.hour),
      Number(parts.minute),
      Number(parts.second)
    );
    timestamp += targetWallTime - observedWallTime;
  }

  return new Date(timestamp);
}

function resolveDateRange(query: DateRangeQuery, now: Date) {
  const timeZone = query.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  const zonedStart = query.from
    ? startOfDayInTimeZone(query.from, timeZone)
    : startOfDay(subDays(now, 30));
  const zonedEnd = query.to
    ? startOfDayInTimeZone(query.to, timeZone)
    : now;

  return {
    startDate: zonedStart,
    endDate: query.to
      ? new Date(zonedEnd.getTime() + 24 * 60 * 60 * 1000 - 1)
      : zonedEnd,
  };
}

function getDateRangeIssue(query: DateRangeQuery) {
  if (query.from && !query.to) {
    return { path: ["from"], message: "Must be on or before today" };
  }

  if (!query.from && query.to) {
    return {
      path: ["to"],
      message: "Must be on or after the default start",
    };
  }

  return { path: ["to"], message: "Must be on or after from" };
}

export const dateRangeQuerySchema = rawDateRangeQuerySchema.transform(
  (query, context) => {
    const range = resolveDateRange(query, new Date());
    if (range.startDate > range.endDate) {
      context.addIssue({
        code: "custom",
        ...getDateRangeIssue(query),
      });
      return z.NEVER;
    }

    return { ...query, ...range };
  }
);

export const boundedIdsSchema = z
  .array(z.string().trim().min(1))
  .min(1)
  .max(500);
export function parseDateRange(
  query: { from?: string; to?: string },
  now = new Date(),
  timeZone?: string
) {
  const result = rawDateRangeQuerySchema.safeParse({ ...query, timeZone });
  if (!result.success) {
    throw new Error("Invalid date range");
  }

  const range = resolveDateRange(result.data, now);
  if (range.startDate > range.endDate) {
    throw new Error("Invalid date range");
  }

  return range;
}

export const apiValidator = <
  Schema extends z.ZodTypeAny,
  Target extends "json" | "query" | "param"
>(target: Target, schema: Schema) => {
  const validator = zValidator(target, schema, (result, c) => {
    if (!result.success) {
      return c.json(
        {
          error: "Invalid request",
          issues: result.error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          })),
        },
        400
      );
    }
  });

  if (target !== "json") {
    return validator;
  }

  return async (context: Parameters<typeof validator>[0], next: Parameters<typeof validator>[1]) => {
    const rawRequest = context.req.raw;
    context.req.raw = rawRequest.clone();

    try {
      return await validator(context, async () => {
        // Clerk needs the original request body after validation to build its
        // own Request instance. The validator has consumed only the clone.
        context.req.raw = rawRequest;
        return await next();
      });
    } finally {
      context.req.raw = rawRequest;
    }
  };
};
