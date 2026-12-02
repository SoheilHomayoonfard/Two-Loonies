"use client";

import { useState } from "react";
import { createExpense, removeExpense, saveExpense } from "@/actions/expenses";
import { categoryColorOrZinc } from "@/lib/categories";
import { mergeStores } from "@/lib/stores";
import type { Category, Expense, ItemSuggestion } from "@/lib/types";
import { todayISO } from "@/lib/timezone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CategoryCreator } from "@/components/category-creator";
import { ConfirmDelete } from "@/components/confirm-delete";
import { DateField } from "@/components/date-field";
import { controlClass, Field } from "@/components/field";
import { SuggestionField } from "@/components/suggestion-field";

export function ExpenseForm({
  expense,
  categories,
  items,
  stores,
  onSaved,
  onCategoryCreated,
}: {
  expense: Expense | null;
  categories: Category[];
  items: ItemSuggestion[];
  stores: string[];
  onSaved: () => void;
  onCategoryCreated: (category: Category) => void;
}) {
  const [itemName, setItemName] = useState(expense?.itemName ?? "");
  const [amount, setAmount] = useState(expense ? expense.amount.toFixed(2) : "");
  const [addedStores, setAddedStores] = useState<string[]>([]);
  const [addingStore, setAddingStore] = useState(false);
  const [newStore, setNewStore] = useState("");
  const storeOptions = mergeStores([...stores, ...addedStores]);
  const [store, setStore] = useState(expense?.store ?? storeOptions[0] ?? "");
  const [category, setCategory] = useState(expense?.category ?? categories[0]?.name ?? "");
  const [date, setDate] = useState(expense?.date ?? todayISO());
  const [addingCategory, setAddingCategory] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const selectedStore =
    storeOptions.find((name) => name.toLowerCase() === store.toLowerCase()) ?? storeOptions[0] ?? "";

  const options = categories.some((item) => item.name === category)
    ? categories
    : [
        ...categories,
        {
          id: "current",
          name: category,
          color: categoryColorOrZinc("zinc"),
          sortOrder: 999,
        },
      ];

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const payload = { itemName, amount, store: selectedStore, category, date };
    const result = expense
      ? await saveExpense({ id: expense.id, ...payload })
      : await createExpense(payload);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onSaved();
  }

  async function destroy() {
    if (!expense) return;
    setPending(true);
    const result = await removeExpense({ id: expense.id });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onSaved();
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
      <SuggestionField
        id="item-name"
        label="Item name"
        value={itemName}
        onChange={setItemName}
        suggestions={items}
        getLabel={(item) => item.itemName}
        placeholder="Milk"
        onPick={(item) => {
          setItemName(item.itemName);
          setCategory(item.category);
          setStore(item.store);
        }}
      />
      <Field label="Amount" htmlFor="amount">
        <Input
          id="amount"
          inputMode="decimal"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          placeholder="0.00"
          className={controlClass}
          required
        />
      </Field>
      <Field label="Store" htmlFor="store">
        <select
          id="store"
          value={selectedStore}
          onChange={(event) => setStore(event.target.value)}
          className="h-11 min-h-[44px] w-full rounded-lg border border-input bg-background px-2.5 text-base"
        >
          {storeOptions.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </Field>
      <Button
        type="button"
        variant="outline"
        className="min-h-[44px]"
        onClick={() => setAddingStore((open) => !open)}
      >
        {addingStore ? "Close new store" : "New store"}
      </Button>
      {addingStore ? (
        <div className="flex flex-col gap-3 rounded-xl bg-muted/60 p-3">
          <Input
            value={newStore}
            onChange={(event) => setNewStore(event.target.value)}
            placeholder="Store name"
            aria-label="Store name"
            className={controlClass}
          />
          <Button
            type="button"
            className="min-h-[44px]"
            onClick={() => {
              const name = newStore.trim();
              if (!name) return;
              const existing = storeOptions.find((item) => item.toLowerCase() === name.toLowerCase());
              setStore(existing ?? name);
              if (!existing) setAddedStores((current) => [...current, name]);
              setNewStore("");
              setAddingStore(false);
            }}
          >
            Add store
          </Button>
        </div>
      ) : null}
      <Field label="Category" htmlFor="category">
        <select
          id="category"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className="h-11 min-h-[44px] w-full rounded-lg border border-input bg-background px-2.5 text-base"
        >
          {options.map((item) => (
            <option key={item.id} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>
      </Field>
      <Button
        type="button"
        variant="outline"
        className="min-h-[44px]"
        onClick={() => setAddingCategory((open) => !open)}
      >
        {addingCategory ? "Close new category" : "New category"}
      </Button>
      {addingCategory ? (
        <CategoryCreator
          onCreated={(created) => {
            onCategoryCreated(created);
            setCategory(created.name);
            setAddingCategory(false);
          }}
        />
      ) : null}
      <DateField id="expense-date" label="Date" value={date} onChange={setDate} />
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" className="min-h-[44px]" disabled={pending}>
        {pending ? "Saving…" : expense ? "Save changes" : "Add expense"}
      </Button>
      {expense ? (
        <ConfirmDelete
          title="Delete this expense?"
          description={`This permanently removes ${expense.itemName}.`}
          pending={pending}
          onConfirm={destroy}
        />
      ) : null}
    </form>
  );
}
