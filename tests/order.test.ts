import { describe, expect, it } from "vitest";
import type { CartLine } from "@/lib/pricing";
import { buildWhatsAppMessage, createOrder, generateOrderRef } from "@/lib/order";
import { ar } from "@/i18n/ar";
import { en } from "@/i18n/en";

const customer = { name: "سارة محمود", phoneE164: "+201012345678", address: "مدينة نصر، شارع عباس العقاد، عمارة ١٢", notes: "" };
const lines: CartLine[] = [
  { key: "a", productId: "box-460", qty: 1, selections: { fillings: ["roumy", "smoked-turkey"], "bomboloni-sauce": ["nutella"] } },
  { key: "b", productId: "donut-classic", qty: 2, selections: { sauce: ["caramel"], fruit: ["strawberry"] } },
];

describe("order", () => {
  it("generates a readable reference", () => {
    const ref = generateOrderRef(new Date(2026, 11, 1), () => new Uint8Array([0, 1, 2, 30]));
    expect(ref).toBe("BH-261201-ABC9");
    expect(generateOrderRef()).toMatch(/^BH-\d{6}-[A-HJ-NP-Z2-9]{4}$/);
  });

  it("builds an Arabic WhatsApp message with all required fields", () => {
    const o = createOrder({ ref: "BH-261201-ABCD", lines, customer, locale: "ar", dict: ar });
    expect(o.total).toBe(460 + 2 * 75 + 15);
    const url = new URL(o.whatsappUrl);
    expect(url.origin + url.pathname).toBe("https://wa.me/201010907593");
    const msg = url.searchParams.get("text")!;
    for (const s of [
      "BH-261201-ABCD", "سارة محمود", "+201012345678", "مدينة نصر", "صوص البومبلوني: نوتيلا",
      "الحشوات: جبنة رومي، تركي مدخن", "1 × 460 ج.م = 460 ج.م", "2 × 75 ج.م = 150 ج.م",
      "التوصيل: 15 ج.م", "الإجمالي المطلوب: 625 ج.م", "فودافون كاش", "في انتظار التحقق", "ملاحظات: لا يوجد",
    ]) expect(msg).toContain(s);
  });

  it("builds an English message and keeps notes", () => {
    const o = createOrder({ ref: "BH-261201-ABCD", lines, customer: { ...customer, notes: "Ring twice & leave at door #3" }, locale: "en", dict: en });
    const msg = new URL(o.whatsappUrl).searchParams.get("text")!;
    expect(msg).toContain("Notes: Ring twice & leave at door #3");
    expect(msg).toContain("Payment status: Awaiting verification");
    expect(msg).toContain("Total to pay: 625 EGP");
    // special characters must be encoded in the raw URL
    expect(o.whatsappUrl).not.toMatch(/[ #&\n]/);
  });

  it("message builder is pure", () => {
    const o = createOrder({ ref: "R", lines, customer, locale: "en", dict: en });
    const base = { ...o } as Partial<typeof o>;
    delete base.whatsappUrl;
    expect(buildWhatsAppMessage(base as typeof o, en.whatsapp)).toBe(buildWhatsAppMessage(base as typeof o, en.whatsapp));
  });
});
