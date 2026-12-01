"use client";
import { X } from "@phosphor-icons/react";
import { useI18n } from "@/i18n/provider";
import type { PricedLine } from "@/lib/pricing";
import { useCart } from "@/store/cart";
import { useUI } from "@/store/ui";
import { ProductImage } from "../ui/ProductImage";
import { QuantityStepper } from "../ui/QuantityStepper";

export function optionText(line: PricedLine, locale: "ar" | "en"): string[] {
  return (line.product.options ?? [])
    .filter((g) => (line.selections[g.id] ?? []).length)
    .map((g) => {
      const names = (line.selections[g.id] ?? []).map((id) => g.choices.find((c) => c.id === id)?.name[locale] ?? id);
      return `${g.name[locale]}: ${names.join(locale === "ar" ? "، " : ", ")}`;
    });
}

export function LineItem({ line }: { line: PricedLine }) {
  const { t, locale, price } = useI18n();
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const showToast = useUI((s) => s.showToast);
  const name = line.product.name[locale];
  return (
    <li className="flex gap-3 rounded-3xl border border-line bg-white p-3">
      <ProductImage product={line.product} alt={name} sizes="80px" className="size-20 shrink-0 rounded-xl" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="title-3 text-brand-900">{name}</h3>
          <button
            type="button"
            onClick={() => {
              remove(line.key);
              showToast(t.cart.removed(name));
            }}
            aria-label={`${t.qty.remove}: ${name}`}
            className="-me-1 -mt-1 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted hover:bg-brand-50 hover:text-brand-900"
          >
            <X size={18} aria-hidden />
          </button>
        </div>
        {optionText(line, locale).map((o) => (
          <p key={o} className="caption-5 text-muted">{o}</p>
        ))}
        <p className="caption-5 text-muted">
          {t.cart.unitPrice}: {price(line.unit)}
        </p>
        <div className="mt-1 flex items-center justify-between gap-2">
          <QuantityStepper size="sm" value={line.qty} removable label={`${t.qty.label}: ${name}`} onChange={(n) => setQty(line.key, n)} />
          <span className="body-4 text-brand-900">{price(line.subtotal)}</span>
        </div>
      </div>
    </li>
  );
}
