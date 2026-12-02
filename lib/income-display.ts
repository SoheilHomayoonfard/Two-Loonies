import { formatCurrency, formatHours } from "@/lib/format";
import type { Income } from "@/lib/types";
import { formatShortDate } from "@/lib/timezone";

export function incomeDetail(income: Income): string | null {
  if (income.type === "PAYCHECK") {
    const parts: string[] = [];
    if (income.periodStart && income.periodEnd) {
      parts.push(
        `${formatShortDate(income.periodStart)} – ${formatShortDate(income.periodEnd)}`,
      );
    } else if (income.periodStart) {
      parts.push(`From ${formatShortDate(income.periodStart)}`);
    } else if (income.periodEnd) {
      parts.push(`Until ${formatShortDate(income.periodEnd)}`);
    }
    if (income.hoursWorked && income.hoursWorked > 0) {
      const rate = income.amount / income.hoursWorked;
      parts.push(
        `${formatHours(income.hoursWorked)} hrs (${formatCurrency(rate)}/hr)`,
      );
    }
    return parts.length > 0 ? parts.join(" • ") : null;
  }
  const reason = income.reason?.trim();
  return reason ? reason : null;
}

export function personLabel(person: "ME" | "SPOUSE"): string {
  return person === "ME" ? "Soheil" : "Rabi";
}

export function incomeTypeLabel(type: Income["type"]): string {
  if (type === "PAYCHECK") return "Paycheck";
  if (type === "FUND") return "Fund";
  return "Other";
}

export function defaultIncomeType(person: "ME" | "SPOUSE"): Income["type"] {
  return person === "SPOUSE" ? "FUND" : "PAYCHECK";
}
