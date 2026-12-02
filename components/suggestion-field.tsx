"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { controlClass, Field } from "@/components/field";

export function SuggestionField<T>({
  id,
  label,
  value,
  onChange,
  suggestions,
  getLabel,
  onPick,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  suggestions: T[];
  getLabel: (item: T) => string;
  onPick: (item: T) => void;
  placeholder?: string;
}) {
  const [open, setOpen] = useState(false);
  const query = value.trim().toLowerCase();
  const matches = suggestions
    .filter((item) => {
      const text = getLabel(item).toLowerCase();
      if (!query) return true;
      return text.includes(query) && text !== query;
    })
    .slice(0, 6);

  return (
    <Field label={label} htmlFor={id}>
      <div className="relative">
        <Input
          id={id}
          value={value}
          placeholder={placeholder}
          autoComplete="off"
          className={controlClass}
          onChange={(event) => {
            onChange(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            window.setTimeout(() => setOpen(false), 160);
          }}
        />
        {open && matches.length > 0 ? (
          <ul className="absolute top-full z-30 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border bg-popover shadow-md">
            {matches.map((item) => {
              const text = getLabel(item);
              return (
                <li key={text}>
                  <button
                    type="button"
                    className="min-h-[44px] w-full px-3 text-left text-base hover:bg-muted"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => {
                      onPick(item);
                      setOpen(false);
                    }}
                  >
                    {text}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </Field>
  );
}
