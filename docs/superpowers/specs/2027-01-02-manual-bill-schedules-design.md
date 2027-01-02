# Manual bill schedules design

**Date:** 2027-01-02

## Goal

Let a user manually schedule recurring bills and create a reviewable transaction draft for every due occurrence. A draft is never saved as a transaction until the user reviews and confirms it.

## Scope

- Add a Bills page to the authenticated dashboard.
- Let users create, edit, pause, resume, and delete schedules.
- Let users review, edit, save, or skip due drafts.
- Support weekly, biweekly, monthly, and yearly schedules with a user-selected first due date.
- Keep schedules manual. Do not infer or import recurring payments.
- Do not add email, push, or browser notifications.

## User experience

The Bills page has two sections: upcoming schedules and drafts ready for review. Each schedule stores a payee, positive bill amount, account, optional category, cadence, and next due date. Schedule editing allows these values to be changed without changing already-created drafts.

When an occurrence is due, Fintrak creates a draft containing the scheduled payee, amount, account, category, and occurrence date. The user can edit the draft before saving it as a transaction, or skip the occurrence. Creating each occurrence advances the schedule to its next date; saving or skipping settles that occurrence. Pausing a schedule prevents new occurrences from becoming due until it is resumed; it does not remove existing drafts. Deleting a schedule removes future scheduling but preserves existing drafts.

Draft creation runs when the authenticated user loads the Bills page. It catches up all due occurrences that have not yet been processed, including occurrences that passed while Fintrak was closed. It creates at most one draft for each schedule occurrence. Due dates that fall beyond the last day of a month use that month's final day (for example, a monthly schedule on the 31st falls on February 28 or 29).

## Data and API design

Add a user-owned `bill_schedules` table with an ID, user ID, payee, positive amount in the app's existing milliunit representation, account ID, nullable category ID, cadence, next due date, and paused/deleted timestamps or equivalent state. Deleting a schedule archives it so pending drafts remain available. Enforce account and category ownership at the API boundary.

Add a `bill_schedule_occurrences` table with an ID, schedule ID, occurrence date, a snapshot of payee, amount, account ID, and nullable category ID, status (`pending`, `saved`, or `skipped`), and nullable transaction ID. The snapshot keeps an existing draft stable if its schedule is later edited. A unique constraint on schedule ID and occurrence date makes catch-up safe to repeat and prevents duplicate drafts. Pending occurrence data is presented as a draft; it becomes a normal transaction only after user confirmation.

Add authenticated Hono endpoints to list schedules and pending drafts, create/update/pause/resume/archive schedules, and save or skip an occurrence. Loading the Bills page invokes an idempotent catch-up operation before returning data. Catch-up processes due dates in order and advances `nextDueDate` for each processed occurrence. Saving a draft creates a transaction with a negative amount, following the app's expense convention, then marks the occurrence saved. Use an occurrence-derived deterministic transaction ID and conflict-safe insertion so a retry after partial completion converges to one transaction and a saved occurrence.

## Ownership and failure behavior

Every read and mutation is scoped to the authenticated user. Schedule creation and editing reject accounts or categories not owned by that user. API validation rejects invalid amounts, unsupported cadences, and invalid dates. If draft catch-up or loading fails, the UI shows an error with a retry action and does not display a false empty state. Saving a draft reports errors without advancing the schedule. Skipping marks only that occurrence and does not create a transaction.

## UI states and accessibility

The page provides loading, empty, populated, and error states. Forms use the existing dialog/sheet and form patterns, label each field, announce validation errors, and remain usable on small screens and by keyboard. Draft actions clearly distinguish saving a transaction from skipping a bill.

## Verification

Cover cadence advancement, month-end dates, due-occurrence catch-up, idempotent draft creation, skip/save behavior, validation, and user ownership using the project's existing test setup. Run the relevant test suite, typecheck, and lint after implementation. Do not apply migrations to the configured database as part of local development work.

## Out of scope

- Automatic recurring-payment detection or bank connections.
- Payment initiation or automatic transaction saving.
- Notifications outside the app.
- Budgets, cashflow forecasts, receipt scanning, or other roadmap features.
