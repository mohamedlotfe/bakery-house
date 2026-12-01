"use client";
import { useCallback } from "react";
import type { Product } from "@/data/menu";
import { useI18n } from "@/i18n/provider";
import { useCart } from "@/store/cart";
import { useUI } from "@/store/ui";

/** Adds simple products straight away; opens the options sheet for products with choices. */
export function useAddProduct() {
  const { t, locale, href } = useI18n();
  const add = useCart((s) => s.add);
  const openSheet = useUI((s) => s.openSheet);
  const showToast = useUI((s) => s.showToast);
  return useCallback(
    (product: Product) => {
      if (product.availability === "soldOut") return;
      if (product.options?.length) {
        openSheet(product.id);
        return;
      }
      add(product.id, {}, 1);
      showToast(t.toast.added(product.name[locale]), { label: t.toast.viewCart, href: href("/checkout/") });
    },
    [add, openSheet, showToast, t, locale, href],
  );
}
