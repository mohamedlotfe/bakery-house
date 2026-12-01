"use client";
import { useI18n } from "@/i18n/provider";
import type { Totals as T } from "@/lib/pricing";

export function Totals({ totals }: { totals: T }) {
  const { t, price } = useI18n();
  return (
    <dl className="flex flex-col gap-2 rounded-3xl border border-line bg-white p-4">
      <div className="flex justify-between body-6 text-muted">
        <dt>{t.cart.subtotal}</dt>
        <dd>{price(totals.subtotal)}</dd>
      </div>
      <div className="flex justify-between body-6 text-muted">
        <dt>{t.cart.delivery}</dt>
        <dd>{price(totals.delivery)}</dd>
      </div>
      <div className="mt-1 flex justify-between border-t border-line pt-3 body-1 text-brand-900">
        <dt>{t.cart.total}</dt>
        <dd>{price(totals.total)}</dd>
      </div>
    </dl>
  );
}
