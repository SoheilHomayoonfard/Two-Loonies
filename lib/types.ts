import type { CategoryColor } from "@/lib/categories";

export type Person = "ME" | "SPOUSE";
export type IncomeType = "PAYCHECK" | "FUND" | "OTHER";
export type IncomeView = Person | "COMBINED";

export type Expense = {
  id: string;
  itemName: string;
  amount: number;
  store: string;
  category: string;
  date: string;
  createdBy: Person | null;
  createdAt: string;
};

export type Income = {
  id: string;
  person: Person;
  type: IncomeType;
  source: string;
  amount: number;
  date: string;
  periodStart: string | null;
  periodEnd: string | null;
  hoursWorked: number | null;
  reason: string | null;
  createdBy: Person | null;
  createdAt: string;
};

export type Category = {
  id: string;
  name: string;
  color: CategoryColor;
  sortOrder: number;
};

export type ItemSuggestion = {
  itemName: string;
  category: string;
  store: string;
};

export type ActionFailure = { ok: false; error: string };
export type ActionSuccess = { ok: true };
export type ActionResult = ActionSuccess | ActionFailure;

export type LoginState = { error: string | null };
