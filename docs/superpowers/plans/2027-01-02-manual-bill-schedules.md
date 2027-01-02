# Manual Bill Schedules Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let users manage manual recurring bill schedules and review one generated transaction draft for each due occurrence.

**Architecture:** Store schedules and occurrences in Drizzle tables. Put cadence math in a pure utility, expose authenticated Hono endpoints with user-scoped repository operations, and build the Bills page with React Query mutations following the existing account and transaction patterns. Due catch-up runs on Bills data reads and is idempotent through a unique schedule/date key; saving a draft uses a deterministic transaction ID so retrying after a partial failure cannot create duplicate transactions.

**Tech Stack:** Next.js App Router, React 19, Hono, Clerk, Drizzle ORM with Neon serverless HTTP, Zod, React Query, Vitest, Tailwind/shadcn.

## Global Constraints

- Keep bill schedules manual; do not infer or import recurring payments.
- Create drafts only when the authenticated user loads Bills data; do not add external notifications.
- A draft is not a transaction until the user confirms it.
- Enforce the authenticated user's ownership of every schedule, account, category, and occurrence.
- Keep amounts in integer milliunits; persisted expense transactions use negative amounts.
- Generate migrations but do not apply them to the configured database.
- Add no dependencies.

---

## File map

- `db/schema.ts`: schedule and occurrence tables, enums/check-compatible text values, relations, and insert schemas.
- `lib/bill-schedules.ts`: pure schedule cadence and due-date functions.
- `lib/__tests__/bill-schedules.test.ts`: cadence, month-end, and leap-year cases.
- `app/api/[[...route]]/bill-schedules.ts`: authenticated route factory, validators, repository contract, and Neon-backed repository.
- `app/api/[[...route]]/route.ts`: mount `/bill-schedules`.
- `app/api/[[...route]]/__tests__/bill-schedules.test.ts`: route, ownership, catch-up, retry, and save/skip behavior with injected dependencies.
- `features/bill-schedules/api/*`: list and mutation hooks with cache invalidation and API error parsing.
- `features/bill-schedules/components/*`: schedule form, schedule list, pending draft list, and loading/error states.
- `app/(dashboard)/bills/page.tsx`: Bills page composition.
- `components/navigation.tsx`: desktop and mobile Bills links.
- `drizzle/`: generated migration and journal/snapshot updates only.

## Task 1: Define and test schedule date rules

**Files:** Create `lib/bill-schedules.ts` and `lib/__tests__/bill-schedules.test.ts`.

**Interfaces:**

```ts
export type BillCadence = "weekly" | "biweekly" | "monthly" | "yearly";
export function nextBillDate(date: Date, cadence: BillCadence, anchorMonth: number, anchorDay: number): Date;
export function dueBillDates(nextDueDate: Date, cadence: BillCadence, today: Date, anchorMonth: number, anchorDay: number): Date[];
```

- [ ] Write failing tests for weekly +7 days, biweekly +14 days, monthly +1 calendar month, yearly +1 calendar year, and month-end clamping (Jan 31 → Feb 28/29 → Mar 31).
- [ ] Write failing tests showing `dueBillDates` includes dates through today, returns none when the next date is future, and advances sequentially without duplicate dates.
- [ ] Run `npx vitest run lib/__tests__/bill-schedules.test.ts` and confirm the expected failures.
- [ ] Implement UTC-safe calendar arithmetic using date-fns already in the project; preserve a schedule's intended day-of-month across short months.
- [ ] Run the focused test file and confirm it passes.

## Task 2: Add persistence and migration

**Files:** Modify `db/schema.ts`; extend `db/__tests__/schema.test.ts`; generate migration files under `drizzle/`.

**Interfaces:**

`billSchedules`: id, userId, payee, positive amount, accountId, nullable categoryId, cadence, nextDueDate, anchorMonth (1–12), anchorDay (1–31), pausedAt, deletedAt. Set anchorMonth and anchorDay from the first due date so monthly and yearly recurrences restore their intended day after clamping; for example, Jan 31 → Feb 28/29 → Mar 31. When the cadence or first due date is edited, reset both anchors from the new first due date. Use cascade on account deletion and set-null on category deletion. `billScheduleOccurrences`: id, scheduleId, occurrenceDate, snapshot payee, positive amount, accountId, nullable categoryId, status, nullable transactionId. Snapshot fields keep a pending draft unchanged after schedule edits. Add a unique index over `(scheduleId, occurrenceDate)` and an index supporting schedule/user due-date reads. Archived schedules stay in storage so occurrence history remains intact.

- [ ] Add schema tests for required columns, account/category delete behavior, occurrence status, and unique schedule/date index.
- [ ] Run `npx vitest run db/__tests__/schema.test.ts` and confirm the new assertions fail before schema changes.
- [ ] Add both tables, inferred record/insert types, and relations. Validate positive schedule amounts and the supported cadence values in Zod.
- [ ] Run the schema test and confirm it passes.
- [ ] Run `npm run db:generate`; inspect the generated SQL and metadata for only the two new tables and their indexes/constraints.
- [ ] Do not run `npm run db:migrate`.

## Task 3: Implement authenticated APIs and idempotent due processing

**Files:** Create `app/api/[[...route]]/bill-schedules.ts` and its test file; modify `app/api/[[...route]]/route.ts`.

**Interfaces:**

```ts
type BillScheduleValues = {
  payee: string; amount: number; accountId: string; categoryId: string | null;
  cadence: BillCadence; nextDueDate: Date;
};
type BillOccurrenceDraft = {
  id: string; scheduleId: string; occurrenceDate: Date; payee: string;
  amount: number; accountId: string; categoryId: string | null;
};
type BillOccurrenceEditValues = {
  payee: string; amount: number; accountId: string; categoryId: string | null;
  date: Date;
};
```

Expose `GET /bill-schedules` (catch up then return active schedules and pending drafts), `POST /bill-schedules`, `PATCH /bill-schedules/:id`, `POST /bill-schedules/:id/pause`, `POST /bill-schedules/:id/resume`, `DELETE /bill-schedules/:id` (archive), `POST /bill-schedules/occurrences/:id/save`, and `POST /bill-schedules/occurrences/:id/skip`.

- [ ] Add route tests using injected auth and repository dependencies for unauthorized access, create/list/edit, foreign account/category rejection, pause/resume/archive, and invalid values.
- [ ] Add route tests for catch-up of multiple missed occurrences, unique-occurrence retry behavior, skipping without transaction creation, and saving a transaction with a negative amount.
- [ ] Run `npx vitest run 'app/api/[[...route]]/__tests__/bill-schedules.test.ts'` and confirm failures.
- [ ] Implement a repository contract and testable Hono app factory, following `createAccountsApp` and `createTransactionsApp` patterns. Keep every query scoped by Clerk user ID.
- [ ] On list, compute all due occurrence dates for each unpaused active schedule and insert occurrences with conflict-do-nothing on the unique key. Advance each schedule through all processed dates.
- [ ] For save, derive a deterministic transaction ID from the occurrence ID. Insert with conflict-do-nothing, then mark the occurrence saved with that same ID; retrying a partial request must converge to one transaction. Verify the occurrence is pending and its schedule belongs to the user before acting.
- [ ] For skip, update only a pending occurrence belonging to the user. Archiving a schedule does not remove pending occurrences.
- [ ] Mount the route and run focused API tests; confirm they pass.

## Task 4: Add client hooks and schedule/draft forms

**Files:** Create the `features/bill-schedules/api/` hooks and `features/bill-schedules/components/` components.

**Interfaces:**

```ts
useGetBillSchedules(): { schedules: BillSchedule[]; drafts: BillOccurrenceDraft[] }
useCreateBillSchedule(): mutation<BillScheduleValues>
useEditBillSchedule(id: string): mutation<BillScheduleValues>
useBillScheduleAction(): { pause(id: string); resume(id: string); archive(id: string) }
useBillOccurrenceAction(): { save(id: string, values: BillOccurrenceEditValues); skip(id: string) }
```

- [ ] Add hooks using Hono RPC client calls, `parseApiResponse`, toasts, and `bill-schedules` query invalidation, matching existing account/transaction hooks.
- [ ] Add a schedule form with payee, positive amount, account, optional category, cadence, and date. Load account/category options with existing hooks and show loading/error states.
- [ ] Add schedule rows with next due date and edit/pause/resume/archive actions; use the existing confirmation dialog for archive.
- [ ] Add pending draft rows with editable payee, date, amount, account, and category plus explicit Save transaction and Skip actions.
- [ ] Add component tests for validation, accessible labels/actions, loading/error and empty states, and draft edits reaching the save callback.
- [ ] Run focused hook/component tests and confirm they pass.

## Task 5: Build Bills page and navigation

**Files:** Create `app/(dashboard)/bills/page.tsx`; modify `components/navigation.tsx`.

- [ ] Add `/bills` to both desktop and mobile navigation using the `CalendarClock` Lucide icon and the active route state.
- [ ] Compose the Bills page with a page heading, add-schedule action, upcoming schedules, and drafts-ready-for-review section.
- [ ] Show retryable loading errors instead of an empty state when the list request fails; show a helpful empty state when there are no schedules or drafts.
- [ ] Verify keyboard operation, small-screen layout, and that no navigation overflow is introduced using existing component conventions.
- [ ] Run focused page/component tests.

## Task 6: Integrate and verify

- [ ] Run `npx vitest run`.
- [ ] Run `npm run typecheck`.
- [ ] Run `npm run lint`.
- [ ] Run `git diff --check` and inspect the final schema migration; leave it unapplied.
- [ ] Confirm account deletion cascade and category deletion set-null behavior match the schema contract, and confirm no receipt scanning, auto-detection, or external notifications were added.

## Plan self-review

- Spec coverage: schedule CRUD, supported cadence, due catch-up, draft save/skip, archive behavior, ownership, error/loading/empty UI, accessibility, migration generation, and no migration application are covered by Tasks 1–6.
- Persistence retries: deterministic transaction ID and unique occurrence key address Neon HTTP retry behavior without requiring a database transaction API.
- No unresolved placeholder steps remain.
