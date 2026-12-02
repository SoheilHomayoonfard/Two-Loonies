"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "cn";
import { categoryColorOrZinc } from "@/lib/categories";
import { formatCurrency, purchaseSummary } from "@/lib/format";
import { expensesPath } from "@/lib/paths";
import type { Category, Expense, ItemSuggestion } from "@/lib/types";
import { formatShortDate } from "@/lib/timezone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CategoryBadge } from "@/components/category-badge";
import { CategoryCreator } from "@/components/category-creator";
import { ExpenseEditor } from "@/components/expenses/expense-editor";
import { controlClass } from "@/components/field";
import { MonthSwitcher } from "@/components/month-switcher";
import { ResponsiveDialog } from "@/components/responsive-dialog";

export function ExpensesScreen({
  month,
  query,
  category,
  expenses,
  categories: initialCategories,
  items,
  stores,
}: {
  month: string;
  query: string;
  category: string;
  expenses: Expense[];
  categories: Category[];
  items: ItemSuggestion[];
  stores: string[];
}) {
  const [search, setSearch] = useState(query);
  const [added, setAdded] = useState<Category[]>([]);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [managing, setManaging] = useState(false);
  const categories = [
    ...initialCategories,
    ...added.filter(
      (item) => !initialCategories.some((existing) => existing.id === item.id),
    ),
  ];

  const selected =
    categories.find((item) => item.name.toLowerCase() === category.toLowerCase())?.name ??
    category;

  const needle = search.trim().toLowerCase();
  const visible = expenses.filter((expense) => {
    const categoryOk = !selected || expense.category.toLowerCase() === selected.toLowerCase();
    const searchOk =
      !needle ||
      expense.itemName.toLowerCase().includes(needle) ||
      expense.store.toLowerCase().includes(needle);
    return categoryOk && searchOk;
  });

  const total = visible.reduce((sum, expense) => sum + expense.amount, 0);
  const pills = [
    ...categories.map((item) => item.name),
    ...expenses
      .map((expense) => expense.category)
      .filter(
        (name) => !categories.some((item) => item.name.toLowerCase() === name.toLowerCase()),
      ),
  ];

  function colorFor(name: string) {
    return (
      categories.find((item) => item.name.toLowerCase() === name.toLowerCase())?.color ??
      categoryColorOrZinc("zinc")
    );
  }

  return (
    <div className="flex flex-col gap-4 py-4">
      <MonthSwitcher
        month={month}
        hrefFor={(next) => expensesPath({ month: next, category: selected || undefined, q: search.trim() || undefined })}
      />
      <Input
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Search items or stores"
        aria-label="Search items or stores"
        className={controlClass}
      />
      <div className="flex gap-2 overflow-x-auto pb-1">
        <Pill href={expensesPath({ month, q: search.trim() || undefined })} active={!selected}>
          All
        </Pill>
        {pills.map((name) => (
          <Pill
            key={name}
            href={expensesPath({ month, category: name, q: search.trim() || undefined })}
            active={selected.toLowerCase() === name.toLowerCase()}
          >
            {name}
          </Pill>
        ))}
      </div>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{purchaseSummary(visible.length, total)}</p>
        <Button type="button" variant="outline" className="min-h-[44px]" onClick={() => setManaging(true)}>
          Categories
        </Button>
      </div>
      {visible.length === 0 ? (
        <p className="rounded-xl bg-card px-4 py-8 text-center text-sm text-muted-foreground ring-1 ring-foreground/10">
          {expenses.length === 0 ? "No purchases this month." : "No purchases match."}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {visible.map((expense) => (
            <li key={expense.id}>
              <button
                type="button"
                onClick={() => setEditing(expense)}
                className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl bg-card px-3 py-3 text-left ring-1 ring-foreground/10"
              >
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{expense.itemName}</span>
                  <span className="block truncate text-sm text-muted-foreground">
                    {expense.store} • {formatShortDate(expense.date)}
                  </span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-1">
                  <span className="font-semibold">{formatCurrency(expense.amount)}</span>
                  <CategoryBadge name={expense.category} color={colorFor(expense.category)} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {editing ? (
        <ExpenseEditor
          open
          expense={editing}
          categories={categories}
          items={items}
          stores={stores}
          onOpenChange={(open) => {
            if (!open) setEditing(null);
          }}
          onCategoryCreated={(created) => setAdded((current) => [...current, created])}
        />
      ) : null}
      <ResponsiveDialog
        open={managing}
        onOpenChange={setManaging}
        title="Categories"
        description="The five defaults are already here. Add any others you need."
      >
        <ul className="mb-4 flex flex-col gap-2">
          {categories.map((item) => (
            <li key={item.id} className="flex min-h-[44px] items-center gap-3">
              <CategoryBadge name={item.name} color={item.color} />
            </li>
          ))}
        </ul>
        <CategoryCreator
          onCreated={(created) => setAdded((current) => [...current, created])}
        />
      </ResponsiveDialog>
    </div>
  );
}

function Pill({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex min-h-[44px] shrink-0 items-center rounded-full px-4 text-sm font-medium",
        active ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
      )}
    >
      {children}
    </Link>
  );
}
