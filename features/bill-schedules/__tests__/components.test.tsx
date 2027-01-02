import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { BillDraftCard } from "@/features/bill-schedules/components/bill-draft-card";
import { BillScheduleForm } from "@/features/bill-schedules/components/bill-schedule-form";
import { BillScheduleList } from "@/features/bill-schedules/components/bill-schedule-list";

describe("bill schedule components", () => {
  it("renders labeled schedule fields and cadence choices", () => {
    const markup = renderToStaticMarkup(
      <BillScheduleForm
        accounts={[{ label: "Cash", value: "account-1" }]}
        categories={[{ label: "Utilities", value: "category-1" }]}
        onSubmit={vi.fn()}
        onCancel={vi.fn()}
      />
    );

    expect(markup).toMatch(/Payee/);
    expect(markup).toMatch(/Amount/);
    expect(markup).toMatch(/Next due date/);
    expect(markup).toMatch(/Every two weeks/);
    expect(markup).toMatch(/Create schedule/);
  });

  it("renders an editable draft with explicit save and skip actions", () => {
    const markup = renderToStaticMarkup(
      <BillDraftCard
        draft={{
          id: "occurrence-1",
          scheduleId: "schedule-1",
          occurrenceDate: new Date(2027, 0, 31),
          payee: "Power",
          amount: 120000,
          accountId: "account-1",
          categoryId: null,
        }}
        accounts={[{ label: "Cash", value: "account-1" }]}
        categories={[]}
        onSave={vi.fn()}
        onSkip={vi.fn()}
      />
    );

    expect(markup).toContain('aria-label="Account for Power"');
    expect(markup).toContain("Transaction date");
    expect(markup).toContain("Save transaction");
    expect(markup).toContain("Skip");
  });

  it("shows paused state and accessible schedule actions", () => {
    const markup = renderToStaticMarkup(
      <BillScheduleList
        schedules={[{
          id: "schedule-1",
          payee: "Power",
          amount: 120000,
          accountId: "account-1",
          categoryId: null,
          cadence: "monthly",
          nextDueDate: new Date(2027, 0, 31),
          pausedAt: new Date(2027, 0, 1),
        }]}
        accountNames={{ "account-1": "Cash" }}
        onEdit={vi.fn()}
        onPause={vi.fn()}
        onResume={vi.fn()}
        onArchive={vi.fn()}
      />
    );

    expect(markup).toContain("Paused");
    expect(markup).toContain('aria-label="Edit Power schedule"');
    expect(markup).toContain('aria-label="Resume Power schedule"');
    expect(markup).toContain('aria-label="Delete Power schedule"');
  });
});
