"use client";

import { useState } from "react";
import { createIncome, removeIncome, saveIncome } from "@/actions/incomes";
import { defaultIncomeType, personLabel } from "@/lib/income-display";
import type { Income, Person } from "@/lib/types";
import { todayISO } from "@/lib/timezone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ConfirmDelete } from "@/components/confirm-delete";
import { DateField } from "@/components/date-field";
import { controlClass, Field } from "@/components/field";

export function IncomeForm({
  income,
  defaultPerson,
  onSaved,
}: {
  income: Income | null;
  defaultPerson: Person;
  onSaved: () => void;
}) {
  const [person, setPerson] = useState<Person>(income?.person ?? defaultPerson);
  const [type, setType] = useState<Income["type"]>(income?.type ?? defaultIncomeType(defaultPerson));
  const [source, setSource] = useState(income?.source ?? "");
  const [amount, setAmount] = useState(income ? income.amount.toFixed(2) : "");
  const [date, setDate] = useState(income?.date ?? todayISO());
  const [periodStart, setPeriodStart] = useState(income?.periodStart ?? "");
  const [periodEnd, setPeriodEnd] = useState(income?.periodEnd ?? "");
  const [hoursWorked, setHoursWorked] = useState(
    income?.hoursWorked ? String(income.hoursWorked) : "",
  );
  const [reason, setReason] = useState(income?.reason ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const payload = {
      person,
      type,
      source,
      amount,
      date,
      periodStart: type === "PAYCHECK" ? periodStart : "",
      periodEnd: type === "PAYCHECK" ? periodEnd : "",
      hoursWorked: type === "PAYCHECK" ? hoursWorked : "",
      reason: type === "PAYCHECK" ? "" : reason,
    };
    const result = income
      ? await saveIncome({ id: income.id, ...payload })
      : await createIncome(payload);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onSaved();
  }

  async function destroy() {
    if (!income) return;
    setPending(true);
    const result = await removeIncome({ id: income.id });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onSaved();
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <p className="text-sm font-medium">Person</p>
        <ToggleGroup
          type="single"
          value={person}
          variant="outline"
          className="w-full"
          onValueChange={(value) => {
            if (value === "ME" || value === "SPOUSE") setPerson(value);
          }}
        >
          <ToggleGroupItem value="ME" className="min-h-[44px] flex-1">
            {personLabel("ME")}
          </ToggleGroupItem>
          <ToggleGroupItem value="SPOUSE" className="min-h-[44px] flex-1">
            {personLabel("SPOUSE")}
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div className="flex flex-col gap-1.5">
        <p className="text-sm font-medium">Type</p>
        <ToggleGroup
          type="single"
          value={type}
          variant="outline"
          className="w-full"
          onValueChange={(value) => {
            if (value === "PAYCHECK" || value === "FUND" || value === "OTHER") setType(value);
          }}
        >
          <ToggleGroupItem value="PAYCHECK" className="min-h-[44px] flex-1">
            Paycheck
          </ToggleGroupItem>
          <ToggleGroupItem value="FUND" className="min-h-[44px] flex-1">
            Fund
          </ToggleGroupItem>
          <ToggleGroupItem value="OTHER" className="min-h-[44px] flex-1">
            Other
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      <Field label="Source" htmlFor="source">
        <Input
          id="source"
          value={source}
          onChange={(event) => setSource(event.target.value)}
          placeholder={type === "FUND" ? "University Fund" : "Farm Boy"}
          className={controlClass}
          required
        />
      </Field>
      <Field label="Amount" htmlFor="income-amount">
        <Input
          id="income-amount"
          inputMode="decimal"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          placeholder="0.00"
          className={controlClass}
          required
        />
      </Field>
      <DateField id="income-date" label="Date" value={date} onChange={setDate} />
      {type === "PAYCHECK" ? (
        <>
          <DateField
            id="period-start"
            label="Period start"
            value={periodStart}
            onChange={setPeriodStart}
            allowClear
          />
          <DateField
            id="period-end"
            label="Period end"
            value={periodEnd}
            onChange={setPeriodEnd}
            allowClear
          />
          <Field label="Hours worked" htmlFor="hours">
            <Input
              id="hours"
              inputMode="decimal"
              value={hoursWorked}
              onChange={(event) => setHoursWorked(event.target.value)}
              placeholder="Optional"
              className={controlClass}
            />
          </Field>
        </>
      ) : (
        <Field label="Reason / notes" htmlFor="reason">
          <textarea
            id="reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Optional"
            className="min-h-24 w-full rounded-lg border border-input bg-background px-3 py-2 text-base"
          />
        </Field>
      )}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" className="min-h-[44px]" disabled={pending}>
        {pending ? "Saving…" : income ? "Save changes" : "Add income"}
      </Button>
      {income ? (
        <ConfirmDelete
          title="Delete this income?"
          description={`This permanently removes ${income.source}.`}
          pending={pending}
          onConfirm={destroy}
        />
      ) : null}
    </form>
  );
}
