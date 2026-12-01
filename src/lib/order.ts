import { business } from "@/config/business";
import type { Dictionary, Locale } from "@/i18n/config";
import { computeTotals, priceLines, type CartLine } from "./pricing";

export type Customer = { name: string; phoneE164: string; address: string; notes: string };

export type OrderLineSnapshot = {
  productId: string;
  name: string;
  options: { group: string; values: string[] }[];
  qty: number;
  unit: number;
  subtotal: number;
  imageName: string | null;
};

export type OrderSnapshot = {
  ref: string;
  createdAt: string;
  locale: Locale;
  customer: Customer;
  lines: OrderLineSnapshot[];
  subtotal: number;
  delivery: number;
  total: number;
  paymentMethod: "vodafone-cash";
  paymentStatus: "awaiting-verification";
  whatsappUrl: string;
};

const REF_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

/** BH-YYMMDD-XXXX, e.g. BH-261201-K7QM. Avoids look alike characters (0/O, 1/I/L). */
export function generateOrderRef(date: Date = new Date(), random?: (n: number) => Uint8Array): string {
  const rand =
    random ??
    ((n: number) => {
      const a = new Uint8Array(n);
      globalThis.crypto.getRandomValues(a);
      return a;
    });
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const code = Array.from(rand(4), (b) => REF_ALPHABET[b % REF_ALPHABET.length]).join("");
  return `BH-${yy}${mm}${dd}-${code}`;
}

export function snapshotLines(lines: CartLine[], locale: Locale): OrderLineSnapshot[] {
  return priceLines(lines).map((l) => ({
    productId: l.productId,
    name: l.product.name[locale],
    options: (l.product.options ?? [])
      .filter((g) => (l.selections[g.id] ?? []).length)
      .map((g) => ({
        group: g.name[locale],
        values: (l.selections[g.id] ?? []).map((id) => g.choices.find((c) => c.id === id)?.name[locale] ?? id),
      })),
    qty: l.qty,
    unit: l.unit,
    subtotal: l.subtotal,
    imageName: l.product.image?.name ?? null,
  }));
}

/** Plain digits for WhatsApp so the bakery can read and match amounts easily. */
const money = (n: number, currency: string) => `${n.toLocaleString("en-US")} ${currency}`;

export function buildWhatsAppMessage(order: Omit<OrderSnapshot, "whatsappUrl">, w: Dictionary["whatsapp"]): string {
  const rule = "────────────";
  const out: string[] = [];
  out.push(`*${w.header}*`);
  out.push(`${w.orderRef}: *${order.ref}*`);
  out.push(rule);
  out.push(`*${w.customer}*`);
  out.push(`${w.name}: ${order.customer.name}`);
  out.push(`${w.phone}: ${order.customer.phoneE164}`);
  out.push(`${w.address}: ${order.customer.address}`);
  out.push(rule);
  out.push(`*${w.items}*`);
  order.lines.forEach((l, i) => {
    out.push(`${i + 1}. ${l.name}`);
    for (const o of l.options) out.push(`   ${o.group}: ${o.values.join(order.locale === "ar" ? "، " : ", ")}`);
    out.push(`   ${w.qty}: ${l.qty} × ${money(l.unit, w.currency)} = ${money(l.subtotal, w.currency)}`);
  });
  out.push(rule);
  out.push(`${w.subtotal}: ${money(order.subtotal, w.currency)}`);
  out.push(`${w.delivery}: ${money(order.delivery, w.currency)}`);
  out.push(`*${w.total}: ${money(order.total, w.currency)}*`);
  out.push(rule);
  out.push(`${w.paymentMethod}: ${w.vodafoneCash}`);
  out.push(`${w.paidTo}: ${business.vodafoneCashNumber}`);
  out.push(`${w.paymentStatus}: ${w.awaiting}`);
  out.push(`${w.notes}: ${order.customer.notes.trim() || w.none}`);
  out.push(rule);
  out.push(w.attachReminder);
  return out.join("\n");
}

export function whatsappUrl(message: string, number: string = business.whatsappNumber): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function createOrder(params: {
  ref: string;
  lines: CartLine[];
  customer: Customer;
  locale: Locale;
  dict: Dictionary;
  now?: Date;
}): OrderSnapshot {
  const totals = computeTotals(params.lines);
  const base = {
    ref: params.ref,
    createdAt: (params.now ?? new Date()).toISOString(),
    locale: params.locale,
    customer: {
      name: params.customer.name.trim(),
      phoneE164: params.customer.phoneE164,
      address: params.customer.address.trim(),
      notes: params.customer.notes.trim(),
    },
    lines: snapshotLines(params.lines, params.locale),
    subtotal: totals.subtotal,
    delivery: totals.delivery,
    total: totals.total,
    paymentMethod: "vodafone-cash" as const,
    paymentStatus: "awaiting-verification" as const,
  };
  return { ...base, whatsappUrl: whatsappUrl(buildWhatsAppMessage(base, params.dict.whatsapp)) };
}
