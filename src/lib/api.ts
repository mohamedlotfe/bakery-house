/**
 * Client for the Worker API (worker/index.ts). Same origin, JSON only.
 * During `next dev` there is no API: stock calls fail quietly and the site
 * behaves as if stock were unlimited. Use `npm run preview` to run both.
 */
import type { OrderSnapshot } from "./order";
import type { StockMap } from "./stock";
import type { Details } from "@/store/checkout";
import type { CartLine } from "./pricing";
import type { Locale } from "@/i18n/config";

export type ApiError =
  | { kind: "sold_out"; items: { productId: string; qty: number; remaining: number }[]; stock: StockMap }
  | { kind: "too_many_orders" }
  | { kind: "invalid" }
  | { kind: "network" };

export async function fetchStock(signal?: AbortSignal): Promise<{ day: string; remaining: StockMap }> {
  const res = await fetch("/api/stock", { cache: "no-store", signal });
  if (!res.ok) throw new Error(`stock ${res.status}`);
  return res.json();
}

export async function placeOrder(input: {
  ref: string | null;
  locale: Locale;
  lines: CartLine[];
  customer: Details;
}): Promise<{ ok: true; order: OrderSnapshot } | { ok: false; error: ApiError }> {
  let res: Response;
  try {
    res = await fetch("/api/orders", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ref: input.ref,
        locale: input.locale,
        customer: input.customer,
        lines: input.lines.map(({ productId, qty, selections }) => ({ productId, qty, selections })),
      }),
    });
  } catch {
    return { ok: false, error: { kind: "network" } };
  }
  const data = (await res.json().catch(() => ({}))) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  if (res.status === 201) return { ok: true, order: data.order };
  if (res.status === 409 && data.error === "sold_out")
    return { ok: false, error: { kind: "sold_out", items: data.items ?? [], stock: data.stock ?? {} } };
  if (res.status === 429) return { ok: false, error: { kind: "too_many_orders" } };
  if (res.status === 400) return { ok: false, error: { kind: "invalid" } };
  return { ok: false, error: { kind: "network" } };
}

/* ---------- admin ---------- */

export type AdminProduct = {
  id: string;
  name: { ar: string; en: string };
  categoryId: string;
  capacity: number;
  dayQty: number | null;
  defaultQty: number | null;
  sold: number;
  remaining: number;
};
export type AdminOrder = {
  ref: string;
  day: string;
  created_at: string;
  updated_at: string;
  status: "pending" | "paid" | "cancelled";
  locale: Locale;
  customer_name: string;
  phone: string;
  address: string;
  notes: string;
  subtotal: number;
  delivery: number;
  total: number;
  lines: OrderSnapshot["lines"];
};
export type AdminSummary = {
  day: string;
  today: string;
  defaultDailyQty: number;
  categories: { id: string; name: { ar: string; en: string } }[];
  products: AdminProduct[];
  orders: AdminOrder[];
};

export class AdminError extends Error {
  constructor(public status: number, public code: string) {
    super(code);
  }
}

export async function adminFetch<T>(password: string, path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/admin${path}`, {
      ...init,
      cache: "no-store",
      headers: { "content-type": "application/json", authorization: `Bearer ${password}`, ...(init.headers ?? {}) },
    });
  } catch {
    throw new AdminError(0, "network");
  }
  const data = (await res.json().catch(() => ({}))) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  if (!res.ok) throw new AdminError(res.status, data.error ?? "error");
  return data as T;
}
