import { listCategories, listExpenseSuggestions, listExpensesForMonth } from "@/lib/data";
import { readSearch } from "@/lib/paths";
import { requireSession } from "@/lib/session";
import { readMonth } from "@/lib/timezone";
import { ExpensesScreen } from "@/components/expenses/expenses-screen";

export default async function ExpensesPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string; q?: string; category?: string }>;
}) {
  await requireSession();
  const params = await searchParams;
  const month = readMonth(params.month);
  const [expenses, categories, suggestions] = await Promise.all([
    listExpensesForMonth(month),
    listCategories(),
    listExpenseSuggestions(),
  ]);

  return (
    <ExpensesScreen
      key={`${month}|${params.q ?? ""}|${params.category ?? ""}`}
      month={month}
      query={readSearch(params.q)}
      category={params.category ?? ""}
      expenses={expenses}
      categories={categories}
      items={suggestions.items}
      stores={suggestions.stores}
    />
  );
}
