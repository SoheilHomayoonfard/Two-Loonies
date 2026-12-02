"use client";

import { useState } from "react";
import { createCategory } from "@/actions/categories";
import { CATEGORY_COLORS, CATEGORY_COLOR_KEYS, type CategoryColor } from "@/lib/categories";
import type { Category } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { controlClass } from "@/components/field";

export function CategoryCreator({
  onCreated,
}: {
  onCreated: (category: Category) => void;
}) {
  const [name, setName] = useState("");
  const [color, setColor] = useState<CategoryColor>("green");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function save() {
    setPending(true);
    setError(null);
    const result = await createCategory({ name, color });
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setName("");
    onCreated(result.category);
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-muted/60 p-3">
      <Input
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Category name"
        aria-label="Category name"
        className={controlClass}
      />
      <div className="flex flex-wrap gap-2">
        {CATEGORY_COLOR_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            aria-label={CATEGORY_COLORS[key].label}
            aria-pressed={color === key}
            className={`size-11 rounded-full border-2 ${color === key ? "border-foreground" : "border-transparent"}`}
            style={{ backgroundColor: CATEGORY_COLORS[key].hex }}
            onClick={() => setColor(key)}
          />
        ))}
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="button" className="min-h-[44px]" disabled={pending} onClick={() => void save()}>
        {pending ? "Adding…" : "Add category"}
      </Button>
    </div>
  );
}
