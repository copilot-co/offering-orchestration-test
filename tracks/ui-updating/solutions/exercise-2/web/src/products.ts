import type { Phone } from "./types";

/** One phone model with every storage size the catalog sells for it. */
export interface Product {
  name: string;
  options: Phone[];
}

/** Groups SKUs by phone name, keeping catalog order and sorting storage sizes ascending. */
export function groupProducts(phones: Phone[]): Product[] {
  const byName = new Map<string, Phone[]>();
  for (const phone of phones) {
    byName.set(phone.name, [...(byName.get(phone.name) ?? []), phone]);
  }
  return [...byName].map(([name, options]) => ({
    name,
    options: [...options].sort((a, b) => a.storageGb - b.storageGb),
  }));
}

export function inStock(product: Product): boolean {
  return product.options.some((option) => option.inStock > 0);
}

export function features(phone: Phone): string[] {
  const list: string[] = [];
  if (phone.supports5g) list.push("5G");
  if (phone.esimCapable) list.push("eSIM");
  return list;
}
