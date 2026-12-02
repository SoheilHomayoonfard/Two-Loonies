export const DEFAULT_STORES = ["Farm Boy", "Metro", "Costco", "Walmart"] as const;

export function mergeStores(names: string[]): string[] {
  const seen = new Set<string>();
  const stores: string[] = [];
  for (const name of [...DEFAULT_STORES, ...names]) {
    const trimmed = name.trim();
    const key = trimmed.toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    stores.push(trimmed);
  }
  return stores;
}
