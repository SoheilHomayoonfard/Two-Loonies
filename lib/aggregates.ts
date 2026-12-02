import { CATEGORY_COLORS, type CategoryColor, categoryColorOrZinc } from "@/lib/categories";
import type { Category, Expense, Income, IncomeType, Person } from "@/lib/types";
import { dateInMonth, formatMonthShort, lastNMonthKeys, shiftMonth } from "@/lib/timezone";

export type PercentChange =
  | { kind: "percent"; value: number }
  | { kind: "empty" };

export type CategorySlice = {
  category: string;
  total: number;
  percent: number;
  color: CategoryColor;
  hex: string;
};

export type SpendRank = {
  name: string;
  total: number;
};

export type IncomeChartPoint = {
  month: string;
  label: string;
  me: number;
  spouse: number;
  total: number;
};

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export function sumAmounts(amounts: number[]): number {
  return roundMoney(amounts.reduce((total, amount) => total + amount, 0));
}

export function percentChange(current: number, previous: number): PercentChange {
  if (previous <= 0) return { kind: "empty" };
  return { kind: "percent", value: ((current - previous) / previous) * 100 };
}

export function spendingByCategory(
  expenses: Expense[],
  categories: Category[],
): CategorySlice[] {
  const totals = new Map<string, number>();
  for (const expense of expenses) {
    totals.set(expense.category, (totals.get(expense.category) ?? 0) + expense.amount);
  }
  const grand = sumAmounts([...totals.values()]);
  return [...totals.entries()]
    .map(([category, total]) => {
      const match = categories.find(
        (item) => item.name.toLowerCase() === category.toLowerCase(),
      );
      const color = categoryColorOrZinc(match?.color ?? "zinc");
      const rounded = roundMoney(total);
      return {
        category,
        total: rounded,
        percent: grand > 0 ? (rounded / grand) * 100 : 0,
        color,
        hex: CATEGORY_COLORS[color].hex,
      };
    })
    .sort((left, right) => right.total - left.total);
}

export function topBy(
  expenses: Expense[],
  key: "itemName" | "store",
  limit = 5,
): SpendRank[] {
  const totals = new Map<string, SpendRank>();
  for (const expense of expenses) {
    const name = expense[key];
    const id = name.toLowerCase();
    const current = totals.get(id);
    if (current) {
      current.total += expense.amount;
    } else {
      totals.set(id, { name, total: expense.amount });
    }
  }
  return [...totals.values()]
    .map((row) => ({ name: row.name, total: roundMoney(row.total) }))
    .sort((left, right) => right.total - left.total)
    .slice(0, limit);
}

export function filterIncomes(
  incomes: Income[],
  view: Person | "COMBINED",
  payOnly = false,
): Income[] {
  return incomes.filter((income) => {
    const personOk = view === "COMBINED" || income.person === view;
    const typeOk = !payOnly || income.type === "PAYCHECK";
    return personOk && typeOk;
  });
}

export function sumIncomesInMonth(incomes: Income[], monthKey: string): number {
  return sumAmounts(
    incomes.filter((income) => dateInMonth(income.date, monthKey)).map((income) => income.amount),
  );
}

export function incomeChart(
  incomes: Income[],
  count: number,
  now = new Date(),
): IncomeChartPoint[] {
  return lastNMonthKeys(count, now).map((month) => {
    const inMonth = incomes.filter((income) => dateInMonth(income.date, month));
    const me = sumAmounts(
      inMonth.filter((income) => income.person === "ME").map((income) => income.amount),
    );
    const spouse = sumAmounts(
      inMonth.filter((income) => income.person === "SPOUSE").map((income) => income.amount),
    );
    return {
      month,
      label: formatMonthShort(month),
      me,
      spouse,
      total: roundMoney(me + spouse),
    };
  });
}

export function incomeSnapshot(incomes: Income[], now = new Date()) {
  const current = lastNMonthKeys(1, now)[0] ?? "";
  const previous = shiftMonth(current, -1);
  const months = lastNMonthKeys(6, now);
  const currentTotal = sumIncomesInMonth(incomes, current);
  const previousTotal = previous ? sumIncomesInMonth(incomes, previous) : 0;
  const average = roundMoney(
    months.reduce((total, month) => total + sumIncomesInMonth(incomes, month), 0) / 6,
  );
  return {
    currentTotal,
    average,
    change: percentChange(currentTotal, previousTotal),
  };
}

export function paycheckIncomes(incomes: Income[], includeAll: boolean): Income[] {
  if (includeAll) return incomes;
  const paycheck: IncomeType = "PAYCHECK";
  return incomes.filter((income) => income.type === paycheck);
}
