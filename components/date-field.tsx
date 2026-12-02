"use client";

import { useState } from "react";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Field } from "@/components/field";
import { formatShortDate, isoFromLocalDate, localDateFromIso, todayISO } from "@/lib/timezone";

export function DateField({
  id,
  label,
  value,
  onChange,
  allowClear = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  allowClear?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const selected = localDateFromIso(value);
  const today = localDateFromIso(todayISO());

  return (
    <Field label={label} htmlFor={id}>
      <div className="flex flex-col items-start gap-1">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            className="h-11 min-h-[44px] w-full justify-start text-base font-normal"
          >
            <CalendarIcon />
            {selected ? formatShortDate(value) : "Choose a date"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={selected}
            today={today}
            onSelect={(next) => {
              if (!next) return;
              onChange(isoFromLocalDate(next));
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
      {allowClear && value ? (
        <button
          type="button"
          className="min-h-[44px] text-sm text-muted-foreground underline-offset-2 hover:underline"
          onClick={() => onChange("")}
        >
          Clear date
        </button>
      ) : null}
      </div>
    </Field>
  );
}
