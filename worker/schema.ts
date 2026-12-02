/**
 * D1 schema. Applied automatically (idempotent) the first time each Worker
 * instance handles an API request, so there is no separate migration step.
 *
 * Stock model: capacity for a product on a day =
 *   stock_days override → stock_defaults override → settings.default_qty (business.ts)
 * Sold = sum of order_items for that day whose order is not cancelled.
 * The trigger aborts the whole order (D1 batch = one transaction) if any item
 * would push sold above capacity, so two people can never buy the last unit.
 */
export const SCHEMA: string[] = [
  `CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS stock_defaults (product_id TEXT PRIMARY KEY, qty INTEGER NOT NULL CHECK (qty >= 0))`,
  `CREATE TABLE IF NOT EXISTS stock_days (
     day TEXT NOT NULL, product_id TEXT NOT NULL, qty INTEGER NOT NULL CHECK (qty >= 0),
     PRIMARY KEY (day, product_id))`,
  `CREATE TABLE IF NOT EXISTS orders (
     ref TEXT PRIMARY KEY, day TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
     status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','cancelled')),
     locale TEXT NOT NULL, customer_name TEXT NOT NULL, phone TEXT NOT NULL, address TEXT NOT NULL,
     notes TEXT NOT NULL DEFAULT '', subtotal INTEGER NOT NULL, delivery INTEGER NOT NULL, total INTEGER NOT NULL,
     lines_json TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS orders_day ON orders (day, created_at)`,
  `CREATE INDEX IF NOT EXISTS orders_phone_day ON orders (phone, day)`,
  `CREATE TABLE IF NOT EXISTS order_items (
     ref TEXT NOT NULL, day TEXT NOT NULL, product_id TEXT NOT NULL, qty INTEGER NOT NULL CHECK (qty > 0),
     PRIMARY KEY (ref, product_id))`,
  `CREATE INDEX IF NOT EXISTS order_items_day ON order_items (day, product_id)`,
  `CREATE TRIGGER IF NOT EXISTS order_items_stock_guard AFTER INSERT ON order_items
   BEGIN
     SELECT RAISE(ABORT, 'sold_out')
     WHERE (SELECT COALESCE(SUM(oi.qty), 0) FROM order_items oi JOIN orders o ON o.ref = oi.ref
            WHERE oi.day = NEW.day AND oi.product_id = NEW.product_id AND o.status != 'cancelled')
         > COALESCE(
             (SELECT qty FROM stock_days WHERE day = NEW.day AND product_id = NEW.product_id),
             (SELECT qty FROM stock_defaults WHERE product_id = NEW.product_id),
             (SELECT CAST(value AS INTEGER) FROM settings WHERE key = 'default_qty'),
             10);
   END`,
];
