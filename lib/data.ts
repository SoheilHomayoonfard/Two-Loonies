import "server-only";
import { DEFAULT_CATEGORIES, categoryColorOrZinc } from "@/lib/categories";
import { mergeStores } from "@/lib/stores";
import type { Category, Expense, Income, ItemSuggestion } from "@/lib/types";
import { monthRange } from "@/lib/timezone";
import { databaseError, getSupabase, toMoney, toOptionalNumber } from "@/lib/supabase";

function mapExpense(row: {
  id: string;
  item_name: string;
  amount: number;
  store: string;
  category: string;
  date: string;
  created_by: Expense["createdBy"];
  created_at: string;
}): Expense {
  return {
    id: row.id,
    itemName: row.item_name,
    amount: toMoney(row.amount),
    store: row.store,
    category: row.category,
    date: row.date,
    createdBy: row.created_by,
    createdAt: row.created_at,
  };
}

function mapIncome(row: {
  id: string;
  person: Income["person"];
  type: Income["type"];
  source: string;
  amount: number;
  date: string;
  period_start: string | null;
  period_end: string | null;
  hours_worked: number | null;
  reason: string | null;
  created_by: Income["createdBy"];
  created_at: string;
}): Income {
  return {
    id: row.id,
    person: row.person,
    type: row.type,
    source: row.source,
    amount: toMoney(row.amount),
    date: row.date,
    periodStart: row.period_start,
    periodEnd: row.period_end,
    hoursWorked: toOptionalNumber(row.hours_worked),
    reason: row.reason,
    createdBy: row.created_by,
    createdAt: row.created_at,
  };
}

function mapCategory(row: {
  id: string;
  name: string;
  color: string;
  sort_order: number;
}): Category {
  return {
    id: row.id,
    name: row.name,
    color: categoryColorOrZinc(row.color),
    sortOrder: row.sort_order,
  };
}

export async function listCategories(): Promise<Category[]> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, color, sort_order")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  if (error) throw databaseError(error);
  const categories = (data ?? []).map(mapCategory);
  const missing = DEFAULT_CATEGORIES.filter(
    (item) => !categories.some((category) => category.name.toLowerCase() === item.name.toLowerCase()),
  );
  if (missing.length === 0) return categories;

  for (const item of missing) {
    const inserted = await supabase.from("categories").insert({
      name: item.name,
      color: item.color,
      sort_order: item.sortOrder,
    });
    if (inserted.error && inserted.error.code !== "23505") {
      throw databaseError(inserted.error);
    }
  }

  const refreshed = await supabase
    .from("categories")
    .select("id, name, color, sort_order")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });
  if (refreshed.error) throw databaseError(refreshed.error);
  return (refreshed.data ?? []).map(mapCategory);
}

export async function insertCategory(input: {
  name: string;
  color: Category["color"];
}): Promise<Category | "duplicate"> {
  const supabase = getSupabase();
  const existing = await listCategories();
  if (existing.some((category) => category.name.toLowerCase() === input.name.toLowerCase())) {
    return "duplicate";
  }
  const sortOrder = existing.reduce((max, category) => Math.max(max, category.sortOrder), 0) + 1;
  const { data, error } = await supabase
    .from("categories")
    .insert({ name: input.name, color: input.color, sort_order: sortOrder })
    .select("id, name, color, sort_order")
    .single();
  if (error) {
    if (error.code === "23505") return "duplicate";
    throw databaseError(error);
  }
  return mapCategory(data);
}

export async function listExpensesForMonth(monthKey: string): Promise<Expense[]> {
  const range = monthRange(monthKey);
  if (!range) return [];
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("expenses")
    .select("id, item_name, amount, store, category, date, created_by, created_at")
    .gte("date", range.start)
    .lte("date", range.end)
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw databaseError(error);
  return (data ?? []).map(mapExpense);
}

export async function listExpenseSuggestions(): Promise<{
  items: ItemSuggestion[];
  stores: string[];
}> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("expenses")
    .select("item_name, store, category, date, created_at")
    .order("date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(1000);
  if (error) throw databaseError(error);

  const items: ItemSuggestion[] = [];
  const seenItems = new Set<string>();
  const stores: string[] = [];
  const seenStores = new Set<string>();
  for (const row of data ?? []) {
    const itemKey = row.item_name.trim().toLowerCase();
    if (itemKey && !seenItems.has(itemKey)) {
      seenItems.add(itemKey);
      items.push({
        itemName: row.item_name,
        category: row.category,
        store: row.store,
      });
    }
    const storeKey = row.store.trim().toLowerCase();
    if (storeKey && !seenStores.has(storeKey)) {
      seenStores.add(storeKey);
      stores.push(row.store);
    }
  }
  return { items, stores: mergeStores(stores) };
}

export async function insertExpense(input: {
  itemName: string;
  amount: number;
  store: string;
  category: string;
  date: string;
  createdBy: Expense["createdBy"];
}): Promise<void> {
  const supabase = getSupabase();
  const { error } = await supabase.from("expenses").insert({
    item_name: input.itemName,
    amount: input.amount,
    store: input.store,
    category: input.category,
    date: input.date,
    created_by: input.createdBy,
  });
  if (error) throw databaseError(error);
}

export async function updateExpense(input: {
  id: string;
  itemName: string;
  amount: number;
  store: string;
  category: string;
  date: string;
}): Promise<void> {
  const supabase = getSupabase();
  const { error } = await supabase
    .from("expenses")
    .update({
      item_name: input.itemName,
      amount: input.amount,
      store: input.store,
      category: input.category,
      date: input.date,
    })
    .eq("id", input.id);
  if (error) throw databaseError(error);
}

export async function deleteExpense(id: string): Promise<void> {
  const supabase = getSupabase();
  const { error } = await supabase.from("expenses").delete().eq("id", id);
  if (error) throw databaseError(error);
}

export async function listIncomes(): Promise<Income[]> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("incomes")
    .select(
      "id, person, type, source, amount, date, period_start, period_end, hours_worked, reason, created_by, created_at",
    )
    .order("date", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(5000);
  if (error) throw databaseError(error);
  return (data ?? []).map(mapIncome);
}

export async function insertIncome(input: {
  person: Income["person"];
  type: Income["type"];
  source: string;
  amount: number;
  date: string;
  periodStart: string | null;
  periodEnd: string | null;
  hoursWorked: number | null;
  reason: string | null;
  createdBy: Income["createdBy"];
}): Promise<void> {
  const supabase = getSupabase();
  const { error } = await supabase.from("incomes").insert({
    person: input.person,
    type: input.type,
    source: input.source,
    amount: input.amount,
    date: input.date,
    period_start: input.periodStart,
    period_end: input.periodEnd,
    hours_worked: input.hoursWorked,
    reason: input.reason,
    created_by: input.createdBy,
  });
  if (error) throw databaseError(error);
}

export async function updateIncome(input: {
  id: string;
  person: Income["person"];
  type: Income["type"];
  source: string;
  amount: number;
  date: string;
  periodStart: string | null;
  periodEnd: string | null;
  hoursWorked: number | null;
  reason: string | null;
}): Promise<void> {
  const supabase = getSupabase();
  const { error } = await supabase
    .from("incomes")
    .update({
      person: input.person,
      type: input.type,
      source: input.source,
      amount: input.amount,
      date: input.date,
      period_start: input.periodStart,
      period_end: input.periodEnd,
      hours_worked: input.hoursWorked,
      reason: input.reason,
    })
    .eq("id", input.id);
  if (error) throw databaseError(error);
}

export async function deleteIncome(id: string): Promise<void> {
  const supabase = getSupabase();
  const { error } = await supabase.from("incomes").delete().eq("id", id);
  if (error) throw databaseError(error);
}
