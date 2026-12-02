export const CATEGORY_COLOR_KEYS = [
  "green",
  "amber",
  "blue",
  "stone",
  "zinc",
  "rose",
  "violet",
  "teal",
  "orange",
  "sky",
] as const;

export type CategoryColor = (typeof CATEGORY_COLOR_KEYS)[number];

export const CATEGORY_COLORS: Record<
  CategoryColor,
  { label: string; hex: string; badge: string }
> = {
  green: {
    label: "Green",
    hex: "#2f7d4a",
    badge: "bg-emerald-100 text-emerald-950",
  },
  amber: {
    label: "Amber",
    hex: "#b45309",
    badge: "bg-amber-100 text-amber-950",
  },
  blue: {
    label: "Blue",
    hex: "#1d4e89",
    badge: "bg-blue-100 text-blue-950",
  },
  stone: {
    label: "Stone",
    hex: "#57534e",
    badge: "bg-stone-200 text-stone-900",
  },
  zinc: {
    label: "Zinc",
    hex: "#52525b",
    badge: "bg-zinc-200 text-zinc-900",
  },
  rose: {
    label: "Rose",
    hex: "#be123c",
    badge: "bg-rose-100 text-rose-950",
  },
  violet: {
    label: "Violet",
    hex: "#6d28d9",
    badge: "bg-violet-100 text-violet-950",
  },
  teal: {
    label: "Teal",
    hex: "#0f766e",
    badge: "bg-teal-100 text-teal-950",
  },
  orange: {
    label: "Orange",
    hex: "#c2410c",
    badge: "bg-orange-100 text-orange-950",
  },
  sky: {
    label: "Sky",
    hex: "#0369a1",
    badge: "bg-sky-100 text-sky-950",
  },
};

export const DEFAULT_CATEGORIES: {
  name: string;
  color: CategoryColor;
  sortOrder: number;
}[] = [
  { name: "Groceries", color: "green", sortOrder: 1 },
  { name: "Dining", color: "amber", sortOrder: 2 },
  { name: "Transport", color: "blue", sortOrder: 3 },
  { name: "Household", color: "stone", sortOrder: 4 },
  { name: "Other", color: "zinc", sortOrder: 5 },
];

export function isCategoryColor(value: string): value is CategoryColor {
  return CATEGORY_COLOR_KEYS.some((color) => color === value);
}

export function categoryColorOrZinc(value: string): CategoryColor {
  return isCategoryColor(value) ? value : "zinc";
}
