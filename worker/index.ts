/**
 * Bakery House Worker: serves the static site (./out) and a small JSON API
 * for daily stock, orders and the admin page. Data lives in Cloudflare D1.
 *
 * Public:  GET  /api/stock            remaining units per product today
 *          POST /api/orders           place an order (reserves stock)
 * Admin:   GET  /api/admin/summary?day=YYYY-MM-DD
 *          PUT  /api/admin/stock      { day, productId, qty|null }
 *          PUT  /api/admin/stock/all  { day, qty }
 *          PUT  /api/admin/defaults   { productId, qty|null }
 *          PATCH /api/admin/orders/:ref { status }
 * Admin requests need "Authorization: Bearer <ADMIN_PASSWORD>".
 */
import { business } from "../src/config/business";
import { categories, getProduct, products } from "../src/data/menu";
import { dictionaries, type Locale } from "../src/i18n/config";
import { addDays, cairoDay, dayToDate, isDay } from "../src/lib/day";
import { createOrder, generateOrderRef } from "../src/lib/order";
import { validateEgyptianMobile } from "../src/lib/phone";
import { invalidGroups, lineKey, MAX_QTY, type CartLine, type Selections } from "../src/lib/pricing";
import { qtyByProduct } from "../src/lib/stock";
import { validateDetails } from "../src/lib/validation";
import { SCHEMA } from "./schema";

export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  ADMIN_PASSWORD?: string;
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
const fail = (status: number, error: string, extra: Record<string, unknown> = {}) => json({ error, ...extra }, status);

let schemaReady: Promise<void> | null = null;
function ensureSchema(env: Env) {
  if (!schemaReady) {
    schemaReady = env.DB.batch([
      ...SCHEMA.map((s) => env.DB.prepare(s)),
      env.DB.prepare(`INSERT OR REPLACE INTO settings (key, value) VALUES ('default_qty', ?)`).bind(
        String(business.stock.defaultDailyQty),
      ),
    ]).then(
      () => undefined,
      (e) => {
        schemaReady = null;
        throw e;
      },
    );
  }
  return schemaReady;
}

/* ---------------- stock ---------------- */

type StockRow = { id: string; capacity: number; dayQty: number | null; defaultQty: number | null; sold: number; remaining: number };

async function stockFor(env: Env, day: string): Promise<StockRow[]> {
  const [days, defs, sold] = await env.DB.batch([
    env.DB.prepare(`SELECT product_id, qty FROM stock_days WHERE day = ?`).bind(day),
    env.DB.prepare(`SELECT product_id, qty FROM stock_defaults`),
    env.DB.prepare(
      `SELECT oi.product_id, SUM(oi.qty) AS sold FROM order_items oi JOIN orders o ON o.ref = oi.ref
       WHERE oi.day = ? AND o.status != 'cancelled' GROUP BY oi.product_id`,
    ).bind(day),
  ]);
  const map = (r: D1Result, k: string) =>
    new Map((r.results as Record<string, unknown>[]).map((x) => [String(x.product_id), Number(x[k])]));
  const dayMap = map(days, "qty");
  const defMap = map(defs, "qty");
  const soldMap = map(sold, "sold");
  return products.map((p) => {
    const dayQty = dayMap.has(p.id) ? dayMap.get(p.id)! : null;
    const defaultQty = defMap.has(p.id) ? defMap.get(p.id)! : null;
    const capacity = dayQty ?? defaultQty ?? business.stock.defaultDailyQty;
    const s = soldMap.get(p.id) ?? 0;
    return { id: p.id, capacity, dayQty, defaultQty, sold: s, remaining: Math.max(0, capacity - s) };
  });
}

/* ---------------- orders ---------------- */

type OrderBody = {
  ref?: unknown;
  locale?: unknown;
  lines?: unknown;
  customer?: { name?: unknown; phone?: unknown; address?: unknown; notes?: unknown };
};

const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");

function parseLines(raw: unknown): CartLine[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 30) return null;
  const out: CartLine[] = [];
  for (const r of raw as Record<string, unknown>[]) {
    const product = getProduct(String(r?.productId ?? ""));
    const qty = Number(r?.qty);
    if (!product || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) return null;
    if (product.availability === "soldOut") return null;
    const selections: Selections = {};
    const rawSel = (r?.selections ?? {}) as Record<string, unknown>;
    for (const g of product.options ?? []) {
      const v = rawSel[g.id];
      selections[g.id] = Array.isArray(v) ? v.map(String).filter((id) => g.choices.some((c) => c.id === id)) : [];
    }
    if (invalidGroups(product, selections).length) return null;
    out.push({ key: lineKey(product.id, selections), productId: product.id, qty, selections });
  }
  return out;
}

async function placeOrder(req: Request, env: Env): Promise<Response> {
  let body: OrderBody;
  try {
    body = (await req.json()) as OrderBody;
  } catch {
    return fail(400, "bad_json");
  }
  const locale: Locale = body.locale === "en" ? "en" : "ar";
  const lines = parseLines(body.lines);
  if (!lines) return fail(400, "invalid_lines");

  const details = {
    name: str(body.customer?.name, 120),
    phone: str(body.customer?.phone, 40),
    address: str(body.customer?.address, 500),
    notes: str(body.customer?.notes, 500),
  };
  const errors = validateDetails(details);
  if (Object.keys(errors).length) return fail(400, "invalid_details", { fields: errors });
  const phone = validateEgyptianMobile(details.phone);
  if (!phone.valid) return fail(400, "invalid_details");

  const day = cairoDay();
  const active = await env.DB.prepare(
    `SELECT COUNT(*) AS n FROM orders WHERE phone = ? AND day = ? AND status != 'cancelled'`,
  )
    .bind(phone.e164, day)
    .first<{ n: number }>();
  if ((active?.n ?? 0) >= business.stock.maxOrdersPerPhonePerDay) return fail(429, "too_many_orders");

  const perProduct = qtyByProduct(lines);
  const wantedRef = typeof body.ref === "string" && /^BH-\d{6}-[A-HJ-NP-Z2-9]{4}$/.test(body.ref) ? body.ref : null;

  for (let attempt = 0; attempt < 4; attempt++) {
    const ref = attempt === 0 && wantedRef?.slice(3, 9) === day.replace(/-/g, "").slice(2) ? wantedRef : generateOrderRef(dayToDate(day));
    const order = createOrder({
      ref,
      lines,
      locale,
      dict: dictionaries[locale],
      customer: { name: details.name, phoneE164: phone.e164, address: details.address, notes: details.notes },
    });
    const now = new Date().toISOString();
    try {
      await env.DB.batch([
        env.DB.prepare(
          `INSERT INTO orders (ref, day, created_at, updated_at, status, locale, customer_name, phone, address, notes, subtotal, delivery, total, lines_json)
           VALUES (?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        ).bind(
          ref, day, now, now, locale, order.customer.name, order.customer.phoneE164, order.customer.address,
          order.customer.notes, order.subtotal, order.delivery, order.total, JSON.stringify(order.lines),
        ),
        ...Object.entries(perProduct).map(([pid, q]) =>
          env.DB.prepare(`INSERT INTO order_items (ref, day, product_id, qty) VALUES (?, ?, ?, ?)`).bind(ref, day, pid, q),
        ),
      ]);
      return json({ order, day }, 201);
    } catch (e) {
      const msg = String((e as Error)?.message ?? e);
      if (msg.includes("sold_out")) {
        const stock = await stockFor(env, day);
        const items = Object.entries(perProduct)
          .map(([productId, qty]) => ({ productId, qty, remaining: stock.find((s) => s.id === productId)?.remaining ?? 0 }))
          .filter((x) => x.qty > x.remaining);
        return fail(409, "sold_out", { items, stock: Object.fromEntries(stock.map((s) => [s.id, s.remaining])) });
      }
      if (msg.includes("UNIQUE") && msg.includes("orders.ref")) continue; // reference collision: try a new one
      throw e;
    }
  }
  return fail(500, "ref_collision");
}

/* ---------------- admin ---------------- */

async function sha256(s: string) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
}
async function isAdmin(req: Request, env: Env): Promise<boolean | null> {
  if (!env.ADMIN_PASSWORD) return null;
  const given = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!given) return false;
  const [a, b] = await Promise.all([sha256(given), sha256(env.ADMIN_PASSWORD)]);
  return crypto.subtle.timingSafeEqual(a, b);
}

const qtyOrNull = (v: unknown): number | null | undefined => {
  if (v === null) return null;
  const n = Number(v);
  return Number.isInteger(n) && n >= 0 && n <= 10000 ? n : undefined;
};

async function admin(req: Request, env: Env, path: string, url: URL): Promise<Response> {
  const ok = await isAdmin(req, env);
  if (ok === null) return fail(503, "admin_not_configured");
  if (!ok) return fail(401, "unauthorized");

  if (req.method === "GET" && path === "/api/admin/summary") {
    const day = isDay(url.searchParams.get("day")) ? url.searchParams.get("day")! : cairoDay();
    const [stock, orders] = await Promise.all([
      stockFor(env, day),
      env.DB.prepare(`SELECT * FROM orders WHERE day = ? ORDER BY created_at DESC`).bind(day).all(),
    ]);
    return json({
      day,
      today: cairoDay(),
      defaultDailyQty: business.stock.defaultDailyQty,
      categories: categories.map((c) => ({ id: c.id, name: c.name })),
      products: stock.map((s) => {
        const p = getProduct(s.id)!;
        return { ...s, name: p.name, categoryId: p.categoryId };
      }),
      orders: (orders.results as Record<string, unknown>[]).map((o) => ({ ...o, lines: JSON.parse(String(o.lines_json)), lines_json: undefined })),
    });
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return fail(400, "bad_json");
  }

  if (req.method === "PUT" && path === "/api/admin/stock") {
    const day = isDay(body.day) ? body.day : null;
    const pid = getProduct(String(body.productId ?? ""))?.id;
    const qty = qtyOrNull(body.qty);
    if (!day || !pid || qty === undefined) return fail(400, "invalid");
    await (qty === null
      ? env.DB.prepare(`DELETE FROM stock_days WHERE day = ? AND product_id = ?`).bind(day, pid)
      : env.DB.prepare(`INSERT OR REPLACE INTO stock_days (day, product_id, qty) VALUES (?, ?, ?)`).bind(day, pid, qty)
    ).run();
    return json({ ok: true });
  }

  if (req.method === "PUT" && path === "/api/admin/stock/all") {
    const day = isDay(body.day) ? body.day : null;
    const qty = qtyOrNull(body.qty);
    if (!day || qty === undefined || qty === null) return fail(400, "invalid");
    await env.DB.batch(
      products.map((p) =>
        env.DB.prepare(`INSERT OR REPLACE INTO stock_days (day, product_id, qty) VALUES (?, ?, ?)`).bind(day, p.id, qty),
      ),
    );
    return json({ ok: true });
  }

  if (req.method === "PUT" && path === "/api/admin/defaults") {
    const pid = getProduct(String(body.productId ?? ""))?.id;
    const qty = qtyOrNull(body.qty);
    if (!pid || qty === undefined) return fail(400, "invalid");
    await (qty === null
      ? env.DB.prepare(`DELETE FROM stock_defaults WHERE product_id = ?`).bind(pid)
      : env.DB.prepare(`INSERT OR REPLACE INTO stock_defaults (product_id, qty) VALUES (?, ?)`).bind(pid, qty)
    ).run();
    return json({ ok: true });
  }

  const m = /^\/api\/admin\/orders\/(BH-\d{6}-[A-Z0-9]{4})$/.exec(path);
  if (req.method === "PATCH" && m) {
    const status = body.status;
    if (status !== "pending" && status !== "paid" && status !== "cancelled") return fail(400, "invalid");
    const order = await env.DB.prepare(`SELECT ref, day, status FROM orders WHERE ref = ?`).bind(m[1]).first<{ ref: string; day: string; status: string }>();
    if (!order) return fail(404, "not_found");
    // Re-activating a cancelled order takes stock again: check it is still available
    if (order.status === "cancelled" && status !== "cancelled") {
      const items = (await env.DB.prepare(`SELECT product_id, qty FROM order_items WHERE ref = ?`).bind(order.ref).all()).results as { product_id: string; qty: number }[];
      const stock = await stockFor(env, order.day);
      const short = items.filter((i) => i.qty > (stock.find((s) => s.id === i.product_id)?.remaining ?? 0));
      if (short.length) return fail(409, "sold_out", { items: short.map((s) => s.product_id) });
    }
    await env.DB.prepare(`UPDATE orders SET status = ?, updated_at = ? WHERE ref = ?`).bind(status, new Date().toISOString(), order.ref).run();
    return json({ ok: true });
  }

  return fail(404, "not_found");
}

/* ---------------- router ---------------- */

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    const path = url.pathname.replace(/\/+$/, "");
    if (!path.startsWith("/api/")) return env.ASSETS.fetch(req);
    try {
      await ensureSchema(env);
      if (req.method === "GET" && path === "/api/stock") {
        const day = cairoDay();
        const stock = await stockFor(env, day);
        return json({
          day,
          nextReset: addDays(day, 1),
          remaining: Object.fromEntries(stock.map((s) => [s.id, s.remaining])),
        });
      }
      if (req.method === "POST" && path === "/api/orders") return await placeOrder(req, env);
      if (path.startsWith("/api/admin/")) return await admin(req, env, path, url);
      return fail(404, "not_found");
    } catch (e) {
      console.error("api_error", path, e);
      return fail(500, "server_error");
    }
  },
} satisfies ExportedHandler<Env>;
