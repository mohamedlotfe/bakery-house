import type { CartLine } from "./pricing";

/** Remaining units per product id for one day. Missing id = unknown (no limit shown). */
export type StockMap = Record<string, number>;

/** Total quantity per product across cart lines (option variants are summed). */
export function qtyByProduct(lines: Pick<CartLine, "productId" | "qty">[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const l of lines) out[l.productId] = (out[l.productId] ?? 0) + l.qty;
  return out;
}

/** Products whose cart quantity is above what is left today. */
export function overStock(lines: Pick<CartLine, "productId" | "qty">[], stock: StockMap | null) {
  if (!stock) return [];
  return Object.entries(qtyByProduct(lines))
    .filter(([id, q]) => typeof stock[id] === "number" && q > stock[id])
    .map(([productId, qty]) => ({ productId, qty, remaining: stock[productId] }));
}
