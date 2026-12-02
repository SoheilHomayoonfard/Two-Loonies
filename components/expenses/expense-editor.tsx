"use client";

import { useEffect, useState } from "react";
import { loadExpenseComposerData, type ComposerData } from "@/actions/expenses";
import type { Category, Expense, ItemSuggestion } from "@/lib/types";
import { ExpenseForm } from "@/components/expenses/expense-form";
import { ResponsiveDialog } from "@/components/responsive-dialog";

export function ExpenseEditor({
  open,
  onOpenChange,
  expense,
  categories,
  items,
  stores,
  onCategoryCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  expense: Expense;
  categories: Category[];
  items: ItemSuggestion[];
  stores: string[];
  onCategoryCreated: (category: Category) => void;
}) {
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Edit expense"
      description="Update or delete this purchase."
    >
      {open ? (
        <ExpenseForm
          expense={expense}
          categories={categories}
          items={items}
          stores={stores}
          onSaved={() => onOpenChange(false)}
          onCategoryCreated={onCategoryCreated}
        />
      ) : null}
    </ResponsiveDialog>
  );
}

export function ExpenseCreateDialog({
  onOpenChange,
}: {
  onOpenChange: (open: boolean) => void;
}) {
  const [data, setData] = useState<ComposerData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void loadExpenseComposerData().then((result) => {
      if (cancelled) return;
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setData(result.data);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <ResponsiveDialog
      open
      onOpenChange={onOpenChange}
      title="Add expense"
      description="Log a purchase in a few taps."
    >
      {error ? <p className="py-4 text-sm text-destructive">{error}</p> : null}
      {!error && !data ? <p className="py-4 text-sm text-muted-foreground">Loading…</p> : null}
      {data ? (
        <ExpenseForm
          expense={null}
          categories={data.categories}
          items={data.items}
          stores={data.stores}
          onSaved={() => onOpenChange(false)}
          onCategoryCreated={(category) =>
            setData((current) =>
              current ? { ...current, categories: [...current.categories, category] } : current,
            )
          }
        />
      ) : null}
    </ResponsiveDialog>
  );
}
