"use server";

import { deleteIncome, insertIncome, updateIncome } from "@/lib/data";
import { revalidateLedger } from "@/lib/revalidate";
import { requireSession } from "@/lib/session";
import type { ActionResult } from "@/lib/types";
import { deleteSchema, firstIssue, incomeInputSchema, incomeUpdateSchema } from "@/lib/validators";

function storedIncome(input: {
  person: "ME" | "SPOUSE";
  type: "PAYCHECK" | "FUND" | "OTHER";
  source: string;
  amount: number;
  date: string;
  periodStart: string | null;
  periodEnd: string | null;
  hoursWorked: number | null;
  reason: string | null;
}) {
  const paycheck = input.type === "PAYCHECK";
  return {
    person: input.person,
    type: input.type,
    source: input.source,
    amount: input.amount,
    date: input.date,
    periodStart: paycheck ? input.periodStart : null,
    periodEnd: paycheck ? input.periodEnd : null,
    hoursWorked: paycheck ? input.hoursWorked : null,
    reason: paycheck ? null : input.reason,
  };
}

export async function createIncome(input: unknown): Promise<ActionResult> {
  const session = await requireSession();
  const parsed = incomeInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
  try {
    await insertIncome({ ...storedIncome(parsed.data), createdBy: session.role });
    revalidateLedger();
    return { ok: true };
  } catch (error) {
    console.error(error);
    return { ok: false, error: "Could not save that income." };
  }
}

export async function saveIncome(input: unknown): Promise<ActionResult> {
  await requireSession();
  const parsed = incomeUpdateSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
  try {
    const { id, ...rest } = parsed.data;
    await updateIncome({ id, ...storedIncome(rest) });
    revalidateLedger();
    return { ok: true };
  } catch (error) {
    console.error(error);
    return { ok: false, error: "Could not update that income." };
  }
}

export async function removeIncome(input: unknown): Promise<ActionResult> {
  await requireSession();
  const parsed = deleteSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
  try {
    await deleteIncome(parsed.data.id);
    revalidateLedger();
    return { ok: true };
  } catch (error) {
    console.error(error);
    return { ok: false, error: "Could not delete that income." };
  }
}
