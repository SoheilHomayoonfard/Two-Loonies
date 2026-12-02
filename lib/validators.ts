import { z } from "zod";
import { CATEGORY_COLOR_KEYS } from "@/lib/categories";
import { parseISODate } from "@/lib/timezone";

export const passcodeSchema = z.string().regex(/^\d{6}$/, "Enter the 6-digit passcode.");

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date.")
  .refine((value) => parseISODate(value) !== null, "Enter a valid date.");

const money = z
  .string()
  .trim()
  .regex(/^\d+(\.\d{1,2})?$/, "Enter an amount like 12.50.")
  .transform((value) => Number(value))
  .refine((value) => value > 0 && value <= 99_999_999.99, "Enter an amount greater than 0.");

const optionalDate = z
  .string()
  .trim()
  .refine((value) => value === "" || parseISODate(value) !== null, "Enter a valid date.")
  .transform((value) => (value === "" ? null : value));

const optionalHours = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || /^\d+(\.\d{1,2})?$/.test(value),
    "Enter hours like 42 or 42.5.",
  )
  .transform((value) => (value === "" ? null : Number(value)))
  .refine(
    (value) => value === null || (value > 0 && value <= 9999.99),
    "Enter hours greater than 0.",
  );

const optionalText = z
  .string()
  .trim()
  .max(240, "Keep this under 240 characters.")
  .transform((value) => (value === "" ? null : value));

export const expenseInputSchema = z.object({
  itemName: z.string().trim().min(1, "Enter an item name.").max(120),
  amount: money,
  store: z.string().trim().min(1, "Enter a store.").max(120),
  category: z.string().trim().min(1, "Choose a category.").max(60),
  date: isoDate,
});

export const expenseUpdateSchema = expenseInputSchema.extend({
  id: z.uuid("Missing expense."),
});

export const deleteSchema = z.object({
  id: z.uuid("Missing record."),
});

export const categoryInputSchema = z.object({
  name: z.string().trim().min(1, "Enter a category name.").max(40),
  color: z.enum(CATEGORY_COLOR_KEYS),
});

export const incomeInputSchema = z
  .object({
    person: z.enum(["ME", "SPOUSE"]),
    type: z.enum(["PAYCHECK", "FUND", "OTHER"]),
    source: z.string().trim().min(1, "Enter a source.").max(120),
    amount: money,
    date: isoDate,
    periodStart: optionalDate,
    periodEnd: optionalDate,
    hoursWorked: optionalHours,
    reason: optionalText,
  })
  .superRefine((value, context) => {
    if (value.periodStart && value.periodEnd && value.periodStart > value.periodEnd) {
      context.addIssue({
        code: "custom",
        path: ["periodEnd"],
        message: "Period end is before period start.",
      });
    }
  });

export const incomeUpdateSchema = incomeInputSchema.safeExtend({
  id: z.uuid("Missing income."),
});

export function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Check the form and try again.";
}
