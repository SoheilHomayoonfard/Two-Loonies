"use server";

import {
  deleteExpense,
  insertExpense,
  listCategories,
  listExpenseSuggestions,
  updateExpense,
} from "@/lib/data";
import { revalidateLedger } from "@/lib/revalidate";
import { requireSession } from "@/lib/session";
import type { ActionResult, Category, ItemSuggestion } from "@/lib/types";
import { deleteSchema, expenseInputSchema, expenseUpdateSchema, firstIssue } from "@/lib/validators";

export type ComposerData = {
  categories: Category[];
  items: ItemSuggestion[];
  stores: string[];
};

async function fail(error: unknown, message: string): Promise<ActionResult> {
  console.error(error);
  return { ok: false, error: message };
}

export async function loadExpenseComposerData(): Promise<
  { ok: true; data: ComposerData } | { ok: false; error: string }
> {
  await requireSession();
  try {
    const [categories, suggestions] = await Promise.all([
      listCategories(),
      listExpenseSuggestions(),
    ]);
    return { ok: true, data: { categories, ...suggestions } };
  } catch (error) {
    console.error(error);
    const message = error instanceof Error ? error.message : "Could not load suggestions.";
    return { ok: false, error: message };
  }
}

export async function createExpense(input: unknown): Promise<ActionResult> {
  const session = await requireSession();
  const parsed = expenseInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
  try {
    await insertExpense({ ...parsed.data, createdBy: session.role });
    revalidateLedger();
    return { ok: true };
  } catch (error) {
    return fail(error, "Could not save that expense.");
  }
}

export async function saveExpense(input: unknown): Promise<ActionResult> {
  await requireSession();
  const parsed = expenseUpdateSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
  try {
    await updateExpense(parsed.data);
    revalidateLedger();
    return { ok: true };
  } catch (error) {
    return fail(error, "Could not update that expense.");
  }
}

export async function removeExpense(input: unknown): Promise<ActionResult> {
  await requireSession();
  const parsed = deleteSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
  try {
    await deleteExpense(parsed.data.id);
    revalidateLedger();
    return { ok: true };
  } catch (error) {
    return fail(error, "Could not delete that expense.");
  }
}
