"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowClockwise,
  CaretLeft,
  CaretRight,
  CheckCircle,
  Phone,
  SignOut,
  WarningCircle,
  WhatsappLogo,
  XCircle,
} from "@phosphor-icons/react";
import { adminT as T } from "@/i18n/admin";
import { formatPrice, formatNumber } from "@/i18n/config";
import { addDays } from "@/lib/day";
import { formatE164 } from "@/lib/phone";
import { AdminError, adminFetch, type AdminOrder, type AdminProduct, type AdminSummary } from "@/lib/api";
import { cn } from "@/lib/cn";
import { Button } from "../ui/Button";

const KEY = "bh-admin";
const price = (n: number) => formatPrice(n, "ar");
const num = (n: number) => formatNumber(n, "ar");

export function AdminApp() {
  const [password, setPassword] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      // Restore the session password after mount (sessionStorage is browser only)
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPassword(sessionStorage.getItem(KEY));
    } catch {}
    setReady(true);
  }, []);

  if (!ready) return null;
  if (!password)
    return (
      <Login
        onLogin={(p) => {
          try {
            sessionStorage.setItem(KEY, p);
          } catch {}
          setPassword(p);
        }}
      />
    );
  return (
    <Dashboard
      password={password}
      onLogout={() => {
        try {
          sessionStorage.removeItem(KEY);
        } catch {}
        setPassword(null);
      }}
    />
  );
}

/* ---------------- login ---------------- */

function Login({ onLogin }: { onLogin: (p: string) => void }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!value) return;
    setBusy(true);
    setError(null);
    try {
      await adminFetch(value, "/summary");
      onLogin(value);
    } catch (err) {
      const code = err instanceof AdminError ? err.code : "network";
      setError(code === "unauthorized" ? T.wrongPassword : code === "admin_not_configured" ? T.notConfigured : T.network);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 px-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/logo-sm.png" alt="Bakery House" width={248} height={206} className="h-24 w-auto self-center" />
      <h1 className="heading-5 text-center text-brand-900">{T.loginTitle}</h1>
      <form onSubmit={submit} className="flex flex-col gap-3 rounded-3xl border border-line bg-white p-4">
        <label htmlFor="pw" className="title-4 text-brand-900">
          {T.password}
        </label>
        <input
          id="pw"
          type="password"
          autoComplete="current-password"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="rounded-2xl border border-line px-3 py-3 body-3 focus:outline-2 focus:outline-brand-700"
          aria-invalid={!!error || undefined}
          aria-describedby={error ? "pw-err" : undefined}
        />
        {error && (
          <p id="pw-err" role="alert" className="caption-4 text-danger">
            {error}
          </p>
        )}
        <Button type="submit" disabled={busy}>
          {T.login}
        </Button>
      </form>
    </main>
  );
}

/* ---------------- dashboard ---------------- */

function Dashboard({ password, onLogout }: { password: string; onLogout: () => void }) {
  const [day, setDay] = useState<string | null>(null);
  const [data, setData] = useState<AdminSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<"orders" | "stock">("orders");
  const [updatedAt, setUpdatedAt] = useState<string>("");

  const load = useCallback(async () => {
    try {
      const d = await adminFetch<AdminSummary>(password, `/summary${day ? `?day=${day}` : ""}`);
      setData(d);
      setError(null);
      setUpdatedAt(new Date().toLocaleTimeString("ar-EG", { hour: "numeric", minute: "2-digit" }));
    } catch (err) {
      if (err instanceof AdminError && err.code === "unauthorized") onLogout();
      else setError(err instanceof AdminError && err.code === "admin_not_configured" ? T.notConfigured : T.network);
    }
  }, [password, day, onLogout]);

  useEffect(() => {
    // Initial load plus auto refresh every 30 seconds
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    const t = setInterval(load, 30_000);
    return () => clearInterval(t);
  }, [load]);

  const shownDay = data?.day ?? day;

  return (
    <div className="min-h-dvh pb-16">
      <header className="sticky top-0 z-20 border-b border-line bg-cream/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/logo-mark.png" alt="" width={160} height={168} className="h-9 w-auto" />
            <h1 className="heading-6 text-brand-900">{T.title}</h1>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={() => void load()} aria-label={T.refresh}>
              <ArrowClockwise size={18} aria-hidden />
              <span className="hidden sm:inline">{T.refresh}</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={onLogout}>
              <SignOut size={18} aria-hidden />
              {T.logout}
            </Button>
          </div>
        </div>
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 pb-3">
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label={T.prevDay}
              onClick={() => shownDay && setDay(addDays(shownDay, -1))}
              className="inline-flex size-10 items-center justify-center rounded-full border border-line bg-white hover:bg-brand-50"
            >
              <CaretRight size={18} aria-hidden />
            </button>
            <input
              type="date"
              value={shownDay ?? ""}
              onChange={(e) => e.target.value && setDay(e.target.value)}
              className="ltr min-h-10 rounded-full border border-line bg-white px-3 body-5"
              aria-label="اليوم"
            />
            <button
              type="button"
              aria-label={T.nextDay}
              onClick={() => shownDay && setDay(addDays(shownDay, 1))}
              className="inline-flex size-10 items-center justify-center rounded-full border border-line bg-white hover:bg-brand-50"
            >
              <CaretLeft size={18} aria-hidden />
            </button>
            {data && data.day !== data.today && (
              <Button variant="secondary" size="sm" onClick={() => setDay(data.today)}>
                {T.today}
              </Button>
            )}
          </div>
          <div role="tablist" className="flex rounded-full border border-line bg-white p-1">
            {(["orders", "stock"] as const).map((k) => (
              <button
                key={k}
                role="tab"
                aria-selected={tab === k}
                onClick={() => setTab(k)}
                className={cn(
                  "min-h-9 rounded-full px-4 button-sm transition-colors duration-300",
                  tab === k ? "bg-brand-700 text-cream" : "text-brand-800 hover:bg-brand-50",
                )}
              >
                {T.tabs[k]}
                {k === "orders" && data ? ` (${num(data.orders.length)})` : ""}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-6">
        {error && (
          <p role="alert" className="mb-4 flex items-center gap-2 rounded-2xl bg-danger-bg p-3 body-5 text-danger">
            <WarningCircle size={20} aria-hidden />
            {error}
          </p>
        )}
        {!data ? (
          <div className="flex flex-col gap-3" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-28 animate-pulse rounded-3xl bg-white" />
            ))}
          </div>
        ) : tab === "orders" ? (
          <Orders data={data} password={password} reload={load} />
        ) : (
          <Stock data={data} password={password} reload={load} />
        )}
        {updatedAt && <p className="mt-6 text-center caption-5 text-muted">{T.updatedAt(updatedAt)}</p>}
      </main>
    </div>
  );
}

/* ---------------- orders ---------------- */

const statusStyle: Record<AdminOrder["status"], string> = {
  pending: "bg-warning-bg text-warning",
  paid: "bg-success-bg text-success",
  cancelled: "bg-danger-bg text-danger",
};

function Orders({ data, password, reload }: { data: AdminSummary; password: string; reload: () => Promise<void> }) {
  const [filter, setFilter] = useState<"all" | AdminOrder["status"]>("all");
  const list = data.orders.filter((o) => filter === "all" || o.status === filter);
  const stats = useMemo(() => {
    const active = data.orders.filter((o) => o.status !== "cancelled");
    return {
      count: active.length,
      paid: data.orders.filter((o) => o.status === "paid").reduce((s, o) => s + o.total, 0),
      pending: data.orders.filter((o) => o.status === "pending").reduce((s, o) => s + o.total, 0),
    };
  }, [data.orders]);

  return (
    <div className="flex flex-col gap-4">
      <dl className="grid grid-cols-3 gap-3">
        {[
          [T.stats.orders, num(stats.count)],
          [T.stats.paid, price(stats.paid)],
          [T.stats.pending, price(stats.pending)],
        ].map(([label, value]) => (
          <div key={label} className="flex flex-col gap-1 rounded-2xl border border-line bg-white p-3">
            <dt className="caption-4 text-muted">{label}</dt>
            <dd className="title-2 text-brand-900">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="no-scrollbar flex gap-2 overflow-x-auto">
        {(["all", "pending", "paid", "cancelled"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className={cn(
              "shrink-0 rounded-full border px-3 py-2 title-4",
              filter === f ? "border-brand-700 bg-brand-700 text-cream" : "border-line bg-white text-brand-900",
            )}
          >
            {T.filters[f]}
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <p className="rounded-3xl border border-dashed border-brand-200 bg-white p-8 text-center body-5 text-muted">{T.noOrders}</p>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {list.map((o) => (
            <OrderCard key={o.ref} order={o} password={password} reload={reload} />
          ))}
        </ul>
      )}
    </div>
  );
}

function OrderCard({ order, password, reload }: { order: AdminOrder; password: string; reload: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const time = new Date(order.created_at).toLocaleTimeString("ar-EG", { hour: "numeric", minute: "2-digit", timeZone: "Africa/Cairo" });
  const waNumber = order.phone.replace("+", "");

  async function setStatus(status: AdminOrder["status"]) {
    setBusy(true);
    setError(null);
    try {
      await adminFetch(password, `/orders/${order.ref}`, { method: "PATCH", body: JSON.stringify({ status }) });
      await reload();
    } catch (err) {
      setError(err instanceof AdminError && err.code === "sold_out" ? T.soldOutReopen : T.network);
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  }

  return (
    <li className={cn("flex flex-col gap-3 rounded-3xl border border-line bg-white p-4", order.status === "cancelled" && "opacity-70")}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col">
          <span className="body-4 ltr text-brand-900 self-start">{order.ref}</span>
          <span className="caption-5 text-muted">{time}</span>
        </div>
        <span className={cn("rounded-full px-3 py-1 caption-3", statusStyle[order.status])}>{T.status[order.status]}</span>
      </div>

      <div className="flex flex-col gap-1">
        <p className="title-3 text-brand-900">{order.customer_name}</p>
        <div className="flex flex-wrap items-center gap-2">
          <span className="body-5 ltr">{formatE164(order.phone)}</span>
          <a href={`tel:${order.phone}`} className="inline-flex items-center gap-1 rounded-full border border-line px-2 py-1 caption-4 text-brand-800 hover:bg-brand-50">
            <Phone size={14} aria-hidden />
            {T.call}
          </a>
          <a
            href={`https://wa.me/${waNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-line px-2 py-1 caption-4 text-success hover:bg-success-bg"
          >
            <WhatsappLogo size={14} aria-hidden />
            {T.chat}
          </a>
        </div>
        <p className="body-6 text-muted">{order.address}</p>
        {order.notes && (
          <p className="body-6 text-ink">
            <span className="text-muted">{T.notes}: </span>
            {order.notes}
          </p>
        )}
      </div>

      <ul className="flex flex-col gap-2 rounded-2xl bg-cream p-3">
        {order.lines.map((l, i) => (
          <li key={i} className="flex justify-between gap-2">
            <div className="flex flex-col">
              <span className="body-5 text-ink">
                {num(l.qty)} × {l.name}
              </span>
              {l.options.map((o) => (
                <span key={o.group} className="caption-5 text-muted">
                  {o.group}: {o.values.join("، ")}
                </span>
              ))}
            </div>
            <span className="body-5 text-ink">{price(l.subtotal)}</span>
          </li>
        ))}
        <li className="flex justify-between border-t border-line pt-2 caption-2 text-muted">
          <span>{T.delivery}</span>
          <span>{price(order.delivery)}</span>
        </li>
        <li className="flex justify-between body-1 text-brand-900">
          <span>{T.total}</span>
          <span>{price(order.total)}</span>
        </li>
      </ul>

      {error && (
        <p role="alert" className="caption-4 text-danger">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {order.status === "pending" && (
          <Button size="sm" disabled={busy} onClick={() => setStatus("paid")}>
            <CheckCircle size={18} aria-hidden />
            {T.markPaid}
          </Button>
        )}
        {order.status !== "cancelled" && (
          <Button
            size="sm"
            variant="secondary"
            disabled={busy}
            className={confirming ? "border-danger text-danger" : ""}
            onClick={() => (confirming ? setStatus("cancelled") : setConfirming(true))}
            onBlur={() => setConfirming(false)}
          >
            <XCircle size={18} aria-hidden />
            {confirming ? T.confirmCancel : T.cancel}
          </Button>
        )}
        {order.status !== "pending" && (
          <Button size="sm" variant="ghost" disabled={busy} onClick={() => setStatus("pending")}>
            {T.reopen}
          </Button>
        )}
      </div>
    </li>
  );
}

/* ---------------- stock ---------------- */

function Stock({ data, password, reload }: { data: AdminSummary; password: string; reload: () => Promise<void> }) {
  const [all, setAll] = useState(String(data.defaultDailyQty));
  const [busy, setBusy] = useState(false);

  async function applyAll(e: React.FormEvent) {
    e.preventDefault();
    const qty = Number(all);
    if (!Number.isInteger(qty) || qty < 0) return;
    setBusy(true);
    try {
      await adminFetch(password, "/stock/all", { method: "PUT", body: JSON.stringify({ day: data.day, qty }) });
      await reload();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="rounded-2xl bg-brand-50 p-3 body-6 text-ink">{T.stockHelp}</p>
      <form onSubmit={applyAll} className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-white p-3">
        <label htmlFor="all-qty" className="body-5 text-brand-900">
          {T.setAll}
        </label>
        <input
          id="all-qty"
          type="number"
          inputMode="numeric"
          min={0}
          value={all}
          onChange={(e) => setAll(e.target.value)}
          className="w-20 rounded-xl border border-line px-2 py-2 text-center body-4"
        />
        <span className="body-5 text-brand-900">{T.setAllSuffix}</span>
        <Button size="sm" type="submit" disabled={busy}>
          {T.apply}
        </Button>
      </form>
      {data.categories.map((c) => {
        const items = data.products.filter((p) => p.categoryId === c.id);
        if (!items.length) return null;
        return (
          <section key={c.id} className="flex flex-col gap-2">
            <h2 className="title-2 text-brand-900">{c.name.ar}</h2>
            <ul className="flex flex-col gap-2">
              {items.map((p) => (
                <StockRow key={`${data.day}-${p.id}-${p.capacity}-${p.defaultQty}`} p={p} day={data.day} fallback={data.defaultDailyQty} password={password} reload={reload} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function StockRow({
  p,
  day,
  fallback,
  password,
  reload,
}: {
  p: AdminProduct;
  day: string;
  fallback: number;
  password: string;
  reload: () => Promise<void>;
}) {
  const [dayQty, setDayQty] = useState(String(p.capacity));
  const [defQty, setDefQty] = useState(p.defaultQty === null ? "" : String(p.defaultQty));
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const dirty = dayQty !== String(p.capacity) || defQty !== (p.defaultQty === null ? "" : String(p.defaultQty));

  async function save() {
    setState("saving");
    try {
      const reqs: Promise<unknown>[] = [];
      if (defQty !== (p.defaultQty === null ? "" : String(p.defaultQty))) {
        reqs.push(
          adminFetch(password, "/defaults", {
            method: "PUT",
            body: JSON.stringify({ productId: p.id, qty: defQty === "" ? null : Number(defQty) }),
          }),
        );
      }
      if (dayQty !== String(p.capacity)) {
        reqs.push(adminFetch(password, "/stock", { method: "PUT", body: JSON.stringify({ day, productId: p.id, qty: Number(dayQty) }) }));
      }
      await Promise.all(reqs);
      setState("saved");
      await reload();
    } catch {
      setState("error");
    }
  }

  async function resetDay() {
    setState("saving");
    try {
      await adminFetch(password, "/stock", { method: "PUT", body: JSON.stringify({ day, productId: p.id, qty: null }) });
      setState("saved");
      await reload();
    } catch {
      setState("error");
    }
  }

  const input = "w-20 rounded-xl border border-line px-2 py-2 text-center body-4 focus:outline-2 focus:outline-brand-700";
  return (
    <li className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white p-3">
      <div className="flex min-w-40 flex-1 flex-col">
        <span className="title-4 text-brand-900">{p.name.ar}</span>
        <span className="caption-4 text-muted">
          {T.sold} {num(p.sold)} ·{" "}
          <span className={p.remaining === 0 ? "text-danger" : p.remaining <= 3 ? "text-warning" : "text-success"}>
            {p.remaining === 0 ? T.soldOut : `${T.remaining} ${num(p.remaining)}`}
          </span>
        </span>
      </div>
      <label className="flex flex-col items-center gap-1 caption-4 text-muted">
        {T.dayQty}
        <input type="number" min={0} inputMode="numeric" value={dayQty} onChange={(e) => setDayQty(e.target.value)} className={input} />
      </label>
      <label className="flex flex-col items-center gap-1 caption-4 text-muted">
        {T.defaultQty}
        <input
          type="number"
          min={0}
          inputMode="numeric"
          value={defQty}
          placeholder={String(fallback)}
          onChange={(e) => setDefQty(e.target.value)}
          className={input}
        />
      </label>
      <div className="flex items-center gap-1">
        <Button size="sm" disabled={!dirty || state === "saving"} onClick={save}>
          {T.save}
        </Button>
        {p.dayQty !== null && (
          <Button size="sm" variant="ghost" disabled={state === "saving"} onClick={resetDay}>
            {T.reset}
          </Button>
        )}
      </div>
      <span aria-live="polite" className="caption-4 text-success">
        {state === "saved" && !dirty ? T.saved : state === "error" ? <span className="text-danger">{T.network}</span> : ""}
      </span>
    </li>
  );
}
