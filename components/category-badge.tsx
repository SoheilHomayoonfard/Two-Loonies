import { cn } from "cn";
import { CATEGORY_COLORS, type CategoryColor } from "@/lib/categories";

export function CategoryBadge({
  name,
  color,
}: {
  name: string;
  color: CategoryColor;
}) {
  return (
    <span
      className={cn(
        "inline-flex max-w-28 items-center truncate rounded-full px-2 py-0.5 text-xs font-medium",
        CATEGORY_COLORS[color].badge,
      )}
    >
      {name}
    </span>
  );
}
