"use client";

import { useState } from "react";
import { incomeDetail, personLabel } from "@/lib/income-display";
import { formatSignedCurrency } from "@/lib/format";
import type { Income, IncomeView, Person } from "@/lib/types";
import { formatShortDate } from "@/lib/timezone";
import { Button } from "@/components/ui/button";
import { IncomeForm } from "@/components/income/income-form";
import { ResponsiveDialog } from "@/components/responsive-dialog";

export function IncomeHistory({
  incomes,
  view,
  defaultPerson,
}: {
  incomes: Income[];
  view: IncomeView;
  defaultPerson: Person;
}) {
  const [editing, setEditing] = useState<Income | null>(null);
  const [adding, setAdding] = useState(false);

  return (
    <div className="flex flex-col gap-3">
      {incomes.length === 0 ? (
        <p className="rounded-xl bg-card px-4 py-8 text-center text-sm text-muted-foreground ring-1 ring-foreground/10">
          No income yet.
        </p>
      ) : (
        <ul className="flex flex-col gap-2 pb-16 md:pb-0">
          {incomes.map((income) => {
            const detail = incomeDetail(income);
            return (
              <li key={income.id}>
                <button
                  type="button"
                  onClick={() => setEditing(income)}
                  className="flex min-h-[44px] w-full flex-col gap-1 rounded-xl bg-card px-3 py-3 text-left ring-1 ring-foreground/10"
                >
                  <span className="flex items-start justify-between gap-3">
                    <span className="font-semibold">
                      {income.source}
                      <span className="font-semibold"> — {formatSignedCurrency(income.amount)}</span>
                    </span>
                    {view === "COMBINED" ? (
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {personLabel(income.person)}
                      </span>
                    ) : null}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {detail
                      ? `${detail} · ${formatShortDate(income.date)}`
                      : formatShortDate(income.date)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <div className="fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 mx-auto w-full max-w-2xl px-4 md:static md:bottom-auto md:px-0">
        <Button type="button" className="min-h-[44px] w-full" onClick={() => setAdding(true)}>
          + Add Income
        </Button>
      </div>
      <ResponsiveDialog
        open={adding}
        onOpenChange={setAdding}
        title="Add income"
        description="Paychecks, funds, and anything else that came in."
      >
        {adding ? (
          <IncomeForm
            income={null}
            defaultPerson={defaultPerson}
            onSaved={() => setAdding(false)}
          />
        ) : null}
      </ResponsiveDialog>
      {editing ? (
        <ResponsiveDialog
          open
          onOpenChange={(open) => {
            if (!open) setEditing(null);
          }}
          title="Edit income"
          description="Update or delete this entry."
        >
          <IncomeForm
            income={editing}
            defaultPerson={editing.person}
            onSaved={() => setEditing(null)}
          />
        </ResponsiveDialog>
      ) : null}
    </div>
  );
}
