import { describe, expect, it } from "vitest";
import { addDays, cairoDay, dayToDate, isDay } from "@/lib/day";
import { overStock, qtyByProduct } from "@/lib/stock";
import { generateOrderRef } from "@/lib/order";

describe("cairo day", () => {
  it("uses Cairo time, not UTC", () => {
    // 23:30 UTC on 1 Dec is already 2 Dec in Cairo (UTC+2)
    expect(cairoDay(new Date("2026-12-01T23:30:00Z"))).toBe("2026-12-02");
    expect(cairoDay(new Date("2026-12-01T21:30:00Z"))).toBe("2026-12-01");
  });
  it("validates and shifts days", () => {
    expect(isDay("2026-12-02")).toBe(true);
    expect(isDay("2026-13-02")).toBe(false);
    expect(isDay("02-12-2026")).toBe(false);
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });
  it("builds order refs for a given day", () => {
    expect(generateOrderRef(dayToDate("2026-12-02"), () => new Uint8Array([0, 0, 0, 0]))).toBe("BH-261202-AAAA");
  });
});

describe("stock helpers", () => {
  const lines = [
    { productId: "box-150", qty: 2 },
    { productId: "box-150", qty: 1 },
    { productId: "honey-cake", qty: 1 },
  ];
  it("sums quantities across option variants", () => {
    expect(qtyByProduct(lines)).toEqual({ "box-150": 3, "honey-cake": 1 });
  });
  it("flags products above remaining stock", () => {
    expect(overStock(lines, { "box-150": 2, "honey-cake": 5 })).toEqual([{ productId: "box-150", qty: 3, remaining: 2 }]);
    expect(overStock(lines, { "box-150": 3 })).toEqual([]);
    expect(overStock(lines, null)).toEqual([]);
  });
});
