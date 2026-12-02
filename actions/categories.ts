"use server";

import { insertCategory } from "@/lib/data";
import { revalidateLedger } from "@/lib/revalidate";
import { requireSession } from "@/lib/session";
import type { Category } from "@/lib/types";
import { categoryInputSchema, firstIssue } from "@/lib/validators";

export async function createCategory(
  input: unknown,
): Promise<{ ok: true; category: Category } | { ok: false; error: string }> {
  await requireSession();
  const parsed = categoryInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
  try {
    const category = await insertCategory(parsed.data);
    if (category === "duplicate") {
      return { ok: false, error: "That category already exists." };
    }
    revalidateLedger();
    return { ok: true, category };
  } catch (error) {
    console.error(error);
    return { ok: false, error: "Could not add that category." };
  }
}
