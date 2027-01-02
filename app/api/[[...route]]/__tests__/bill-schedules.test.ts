import type { MiddlewareHandler } from "hono";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  createBillSchedulesApp,
  type BillScheduleRecord,
  type BillSchedulesDependencies,
  type BillSchedulesRepository,
} from "@/app/api/[[...route]]/bill-schedules";

vi.mock("@/db/drizzle", () => ({ db: {} }));

const schedule: BillScheduleRecord = {
  id: "bill-a",
  userId: "user-a",
  payee: "Power",
  amount: 120000,
  accountId: "account-a",
  categoryId: null,
  cadence: "monthly",
  nextDueDate: new Date(2027, 0, 31),
  anchorMonth: 1,
  anchorDay: 31,
  pausedAt: null,
  deletedAt: null,
};

function createRepository(): BillSchedulesRepository {
  return {
    list: vi.fn().mockResolvedValue([schedule]),
    listPending: vi.fn().mockResolvedValue([]),
    listDue: vi.fn().mockResolvedValue([]),
    create: vi.fn().mockResolvedValue(schedule),
    update: vi.fn().mockResolvedValue(schedule),
    setPausedAt: vi.fn().mockResolvedValue(schedule),
    archive: vi.fn().mockResolvedValue({ id: schedule.id }),
    insertOccurrenceIfMissing: vi.fn().mockResolvedValue(undefined),
    advance: vi.fn().mockResolvedValue(true),
    findOccurrence: vi.fn().mockResolvedValue(undefined),
    saveOccurrence: vi.fn().mockResolvedValue("bill_occurrence-a"),
    skipOccurrence: vi.fn().mockResolvedValue(true),
    ownedAccountIds: vi.fn().mockImplementation(async (_userId, ids) => ids),
    ownedCategoryIds: vi.fn().mockImplementation(async (_userId, ids) => ids),
  };
}

function createTestApp(input: {
  userId?: string | null;
  repository?: BillSchedulesRepository;
  today?: Date;
} = {}) {
  const repository = input.repository ?? createRepository();
  const dependencies = {
    authMiddleware: vi.fn<MiddlewareHandler>(async (_context, next) => next()),
    getUserId: vi.fn(() => input.userId === undefined ? "user-a" : input.userId),
    repository,
    now: () => input.today ?? new Date(2027, 2, 31),
  } satisfies BillSchedulesDependencies;
  return { app: createBillSchedulesApp(dependencies), repository };
}

function jsonRequest(method: "POST" | "PATCH", body: unknown) {
  return {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  };
}

describe("bill schedules API", () => {
  beforeEach(() => vi.clearAllMocks());

  it("requires authentication before listing or catching up schedules", async () => {
    const repository = createRepository();
    const { app } = createTestApp({ userId: null, repository });

    const response = await app.request("/");

    expect(response.status).toBe(401);
    expect(repository.listDue).not.toHaveBeenCalled();
    expect(repository.list).not.toHaveBeenCalled();
  });

  it("creates one pending occurrence for each missed date and advances the schedule", async () => {
    const repository = createRepository();
    vi.mocked(repository.listDue).mockResolvedValue([schedule]);
    const { app } = createTestApp({ repository });

    const response = await app.request("/");

    expect(response.status).toBe(200);
    expect(repository.insertOccurrenceIfMissing).toHaveBeenCalledTimes(3);
    expect(vi.mocked(repository.insertOccurrenceIfMissing).mock.calls.map(([value]) => value.occurrenceDate)).toEqual([
      new Date(2027, 0, 31),
      new Date(2027, 1, 28),
      new Date(2027, 2, 31),
    ]);
    expect(repository.advance).toHaveBeenCalledWith(
      "user-a",
      "bill-a",
      schedule.nextDueDate,
      new Date(2027, 3, 30)
    );
  });

  it("rejects a schedule whose account is not owned by the caller", async () => {
    const repository = createRepository();
    vi.mocked(repository.ownedAccountIds).mockResolvedValue([]);
    const { app } = createTestApp({ repository });

    const response = await app.request("/", jsonRequest("POST", {
      payee: "Power",
      amount: 120000,
      accountId: "other-account",
      categoryId: null,
      cadence: "monthly",
      nextDueDate: "2027-04-30",
    }));

    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ error: "Account not found" });
    expect(repository.create).not.toHaveBeenCalled();
  });

  it("returns a structured validation error for an unsupported cadence", async () => {
    const { app } = createTestApp();
    const response = await app.request("/", jsonRequest("POST", {
      payee: "Power",
      amount: 120000,
      accountId: "account-a",
      categoryId: null,
      cadence: "daily",
      nextDueDate: "2027-04-30",
    }));

    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ error: "Invalid request" });
  });

  it("does not save a draft with an account owned by another user", async () => {
    const repository = createRepository();
    vi.mocked(repository.ownedAccountIds).mockResolvedValue([]);
    const { app } = createTestApp({ repository });

    const response = await app.request(
      "/occurrences/occ-a/save",
      jsonRequest("POST", {
        payee: "Power",
        amount: 120000,
        accountId: "other-account",
        categoryId: null,
        date: "2027-03-31",
      })
    );

    expect(response.status).toBe(403);
    expect(repository.saveOccurrence).not.toHaveBeenCalled();
  });

  it("saves an owned pending draft through the repository with the reviewed values", async () => {
    const repository = createRepository();
    const { app } = createTestApp({ repository });

    const response = await app.request(
      "/occurrences/occ-a/save",
      jsonRequest("POST", {
        payee: "Power",
        amount: 125000,
        accountId: "account-a",
        categoryId: null,
        date: "2027-03-31",
      })
    );

    expect(response.status).toBe(200);
    expect(repository.saveOccurrence).toHaveBeenCalledWith("user-a", "occ-a", {
      payee: "Power",
      amount: 125000,
      accountId: "account-a",
      categoryId: null,
      date: new Date("2027-03-31T00:00:00.000Z"),
    });
  });

  it("supports pause, resume, and archive actions for the caller's schedule", async () => {
    const repository = createRepository();
    const { app } = createTestApp({ repository });

    expect((await app.request("/bill-a/pause", { method: "POST" })).status).toBe(200);
    expect((await app.request("/bill-a/resume", { method: "POST" })).status).toBe(200);
    expect((await app.request("/bill-a", { method: "DELETE" })).status).toBe(200);
    expect(repository.setPausedAt).toHaveBeenCalledTimes(2);
    expect(repository.archive).toHaveBeenCalledWith("user-a", "bill-a", expect.any(Date));
  });

  it("marks a pending occurrence skipped without creating a transaction", async () => {
    const repository = createRepository();
    const { app } = createTestApp({ repository });

    const response = await app.request("/occurrences/occ-a/skip", { method: "POST" });

    expect(response.status).toBe(200);
    expect(repository.skipOccurrence).toHaveBeenCalledWith("user-a", "occ-a");
    expect(repository.saveOccurrence).not.toHaveBeenCalled();
  });
});
