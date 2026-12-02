import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatMonthLabel, shiftMonth } from "@/lib/timezone";

export function MonthSwitcher({
  month,
  hrefFor,
}: {
  month: string;
  hrefFor: (month: string) => string;
}) {
  const previous = shiftMonth(month, -1);
  const next = shiftMonth(month, 1);
  const linkClass =
    "flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-foreground hover:bg-muted";

  return (
    <div className="flex items-center justify-between gap-2">
      {previous ? (
        <Link href={hrefFor(previous)} aria-label="Previous month" className={linkClass}>
          <ChevronLeft />
        </Link>
      ) : (
        <span className="size-11" />
      )}
      <h1 className="text-center text-lg font-semibold">{formatMonthLabel(month)}</h1>
      {next ? (
        <Link href={hrefFor(next)} aria-label="Next month" className={linkClass}>
          <ChevronRight />
        </Link>
      ) : (
        <span className="size-11" />
      )}
    </div>
  );
}
