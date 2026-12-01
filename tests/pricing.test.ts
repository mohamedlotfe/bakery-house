import { describe, expect, it } from "vitest";
import type { CartLine } from "@/lib/pricing";
import { computeTotals, invalidGroups, lineKey, unitPrice } from "@/lib/pricing";
import { getProduct, products } from "@/data/menu";
import { productPrices } from "@/data/prices";

const P = (id: string) => getProduct(id)!;

describe("pricing", () => {
  it("every product has a price and every price has a product", () => {
    for (const p of products) expect(productPrices[p.id]).toBeDefined();
    expect(Object.keys(productPrices).sort()).toEqual(products.map((p) => p.id).sort());
  });

  it("adds the fruit topping charge", () => {
    expect(unitPrice(P("donut-classic"), { sauce: ["nutella"] })).toBe(55);
    expect(unitPrice(P("donut-classic"), { sauce: ["nutella"], fruit: ["strawberry"] })).toBe(75);
  });

  it("computes totals with a flat delivery fee", () => {
    const lines: CartLine[] = [
      { key: "a", productId: "box-350", qty: 2, selections: {} },
      { key: "b", productId: "donut-volcano", qty: 3, selections: { sauce: ["kinder"], fruit: ["pistachio"] } },
      { key: "c", productId: "extra-honey", qty: 1, selections: {} },
    ];
    const t = computeTotals(lines, 15);
    expect(t.subtotal).toBe(2 * 350 + 3 * 100 + 35);
    expect(t.delivery).toBe(15);
    expect(t.total).toBe(1035 + 15);
    expect(t.itemsCount).toBe(6);
  });

  it("charges no delivery for an empty cart and ignores removed products", () => {
    expect(computeTotals([], 15).total).toBe(0);
    expect(computeTotals([{ key: "x", productId: "gone", qty: 2, selections: {} }], 15).total).toBe(0);
  });

  it("builds the same key regardless of choice order", () => {
    expect(lineKey("box-550", { fillings: ["roumy", "luncheon"] })).toBe(lineKey("box-550", { fillings: ["luncheon", "roumy"] }));
    expect(lineKey("box-550", { fillings: ["roumy"] })).not.toBe(lineKey("box-550", { fillings: ["luncheon"] }));
  });

  it("validates required and maximum choices", () => {
    const box = P("box-460"); // fillings up to 3 + bomboloni sauce
    expect(invalidGroups(box, {})).toEqual(["fillings", "bomboloni-sauce"]);
    expect(invalidGroups(box, { fillings: ["roumy", "luncheon"], "bomboloni-sauce": ["nutella"] })).toEqual([]);
    expect(invalidGroups(box, { fillings: ["roumy", "luncheon", "emmental", "flamenk"], "bomboloni-sauce": ["nutella"] })).toEqual(["fillings"]);
  });
});
