import { business } from "@/config/business";
import { optionPrices, productPrices } from "@/data/prices";
import { getProduct, type Product } from "@/data/menu";

/** Chosen option ids per option group id. */
export type Selections = Record<string, string[]>;

export type CartLine = {
  key: string;
  productId: string;
  qty: number;
  selections: Selections;
};

export const MAX_QTY = 20;

export function basePrice(product: Product): number {
  return productPrices[product.id].egp;
}

export function isPlaceholderPrice(product: Product): boolean {
  return productPrices[product.id].status === "placeholder";
}

export function unitPrice(product: Product, selections: Selections = {}): number {
  let total = basePrice(product);
  for (const group of product.options ?? []) {
    for (const choiceId of selections[group.id] ?? []) {
      const choice = group.choices.find((c) => c.id === choiceId);
      if (choice?.priceId) total += optionPrices[choice.priceId].egp;
    }
  }
  return total;
}

/** Lowest possible price, used for "from" labels. */
export function fromPrice(product: Product): number {
  return basePrice(product);
}

export function lineKey(productId: string, selections: Selections): string {
  const parts = Object.keys(selections)
    .sort()
    .filter((g) => selections[g].length)
    .map((g) => `${g}=${[...selections[g]].sort().join(",")}`);
  return [productId, ...parts].join("|");
}

/** Returns the ids of option groups whose selection is incomplete or invalid. */
export function invalidGroups(product: Product, selections: Selections): string[] {
  const bad: string[] = [];
  for (const g of product.options ?? []) {
    const chosen = (selections[g.id] ?? []).filter((id) => g.choices.some((c) => c.id === id));
    if (chosen.length < g.min || chosen.length > g.max) bad.push(g.id);
  }
  return bad;
}

export function needsOptions(product: Product): boolean {
  return (product.options ?? []).some((g) => g.min > 0 || g.choices.length > 0);
}

export function clampQty(n: number): number {
  if (!Number.isFinite(n)) return 1;
  return Math.max(1, Math.min(MAX_QTY, Math.round(n)));
}

export type PricedLine = CartLine & { product: Product; unit: number; subtotal: number };

/** Joins cart lines with current menu data. Lines for removed products are dropped. */
export function priceLines(lines: CartLine[]): PricedLine[] {
  const out: PricedLine[] = [];
  for (const line of lines) {
    const product = getProduct(line.productId);
    if (!product) continue;
    const unit = unitPrice(product, line.selections);
    out.push({ ...line, product, unit, subtotal: unit * line.qty });
  }
  return out;
}

export type Totals = { itemsCount: number; subtotal: number; delivery: number; total: number };

export function computeTotals(lines: CartLine[], deliveryFee: number = business.deliveryFee): Totals {
  const priced = priceLines(lines);
  const subtotal = priced.reduce((s, l) => s + l.subtotal, 0);
  const itemsCount = priced.reduce((s, l) => s + l.qty, 0);
  const delivery = itemsCount > 0 ? deliveryFee : 0;
  return { itemsCount, subtotal, delivery, total: subtotal + delivery };
}
