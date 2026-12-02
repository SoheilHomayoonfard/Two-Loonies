import type { IncomeView, Person } from "@/lib/types";

export function expensesPath(input: {
  month: string;
  category?: string;
  q?: string;
}): string {
  const params = new URLSearchParams();
  params.set("month", input.month);
  if (input.category) params.set("category", input.category);
  if (input.q) params.set("q", input.q);
  return `/expenses?${params.toString()}`;
}

export function overviewPath(input: { month: string; payOnly?: boolean }): string {
  const params = new URLSearchParams();
  params.set("month", input.month);
  if (input.payOnly) params.set("payOnly", "1");
  return `/overview?${params.toString()}`;
}

export function incomePath(view: IncomeView): string {
  return `/income?view=${view}`;
}

export function readPayOnly(value: string | undefined): boolean {
  return value === "1";
}

export function readSearch(value: string | undefined): string {
  return value?.trim() ?? "";
}

export function readIncomeView(value: string | undefined, fallback: Person): IncomeView {
  if (value === "ME" || value === "SPOUSE" || value === "COMBINED") return value;
  return fallback;
}
