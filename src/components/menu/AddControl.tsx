"use client";
import { Plus } from "@phosphor-icons/react";
import type { Product } from "@/data/menu";
import { useI18n } from "@/i18n/provider";
import { lineKey } from "@/lib/pricing";
import { useCart, useProductQty } from "@/store/cart";
import { useRemaining } from "@/store/stock";
import { cn } from "@/lib/cn";
import { QuantityStepper } from "../ui/QuantityStepper";
import { useAddProduct } from "./useAddProduct";

/**
 * Simple products: "Add" turns into a quantity stepper bound to the cart.
 * Products with options: "Choose" opens the options sheet; a badge shows how many are in the cart.
 */
export function AddControl({ product, compact }: { product: Product; compact?: boolean }) {
  const { t, locale, num } = useI18n();
  const addProduct = useAddProduct();
  const hydrated = useCart((s) => s.hydrated);
  const inCart = useProductQty(product.id);
  const setQty = useCart((s) => s.setQty);
  const hasOptions = !!product.options?.length;
  const name = product.name[locale];
  const remaining = useRemaining(product.id);
  const soldOutToday = remaining === 0 && inCart === 0;

  // The availability badge already says "sold out"; no add control
  if (product.availability === "soldOut" || soldOutToday) return null;

  if (!hasOptions && hydrated && inCart > 0) {
    const key = lineKey(product.id, {});
    return (
      <QuantityStepper
        size="sm"
        value={inCart}
        removable
        max={remaining}
        label={`${t.qty.label}: ${name}`}
        onChange={(n) => setQty(key, n)}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => addProduct(product)}
      aria-label={`${hasOptions ? t.menu.choose : t.menu.add}: ${name}`}
      className={cn(
        "relative inline-flex items-center justify-center gap-1 rounded-full bg-brand-700 text-cream",
        "transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-brand-800 active:scale-[0.98]",
        compact ? "size-11" : "min-h-10 px-3 py-2 button-sm",
      )}
    >
      <Plus size={18} weight="bold" aria-hidden />
      {!compact && <span>{hasOptions ? t.menu.choose : t.menu.add}</span>}
      {hasOptions && hydrated && inCart > 0 && (
        <span className="absolute -top-1 -end-1 flex h-5 min-w-5 items-center justify-center rounded-full border border-brand-200 bg-cream px-1 caption-3 text-brand-800">
          {num(inCart)}
        </span>
      )}
    </button>
  );
}
