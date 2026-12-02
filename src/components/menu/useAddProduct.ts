"use client";
import { useCallback } from "react";
import type { Product } from "@/data/menu";
import { useI18n } from "@/i18n/provider";
import { useCart } from "@/store/cart";
import { useStock } from "@/store/stock";
import { useUI } from "@/store/ui";

/** How many more units of a product can go in the cart today (Infinity when stock is unknown). */
export function roomLeft(productId: string): number {
  const remaining = useStock.getState().remaining?.[productId];
  if (remaining === undefined) return Infinity;
  const inCart = useCart.getState().lines.reduce((n, l) => (l.productId === productId ? n + l.qty : n), 0);
  return Math.max(0, remaining - inCart);
}

/** Adds simple products straight away; opens the options sheet for products with choices. */
export function useAddProduct() {
  const { t, locale, href } = useI18n();
  const add = useCart((s) => s.add);
  const openSheet = useUI((s) => s.openSheet);
  const showToast = useUI((s) => s.showToast);
  return useCallback(
    (product: Product) => {
      if (product.availability === "soldOut") return;
      const name = product.name[locale];
      if (roomLeft(product.id) < 1) {
        const remaining = useStock.getState().remaining?.[product.id] ?? 0;
        showToast(t.menu.limitReached(remaining, name));
        return;
      }
      if (product.options?.length) {
        openSheet(product.id);
        return;
      }
      add(product.id, {}, 1);
      showToast(t.toast.added(name), { label: t.toast.viewCart, href: href("/checkout/") });
    },
    [add, openSheet, showToast, t, locale, href],
  );
}
