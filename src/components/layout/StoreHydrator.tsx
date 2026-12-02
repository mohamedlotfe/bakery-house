"use client";
import { useEffect } from "react";
import { useCart } from "@/store/cart";
import { useCheckout } from "@/store/checkout";
import { useStock } from "@/store/stock";

/** Loads the saved cart and checkout progress after the first render to avoid hydration mismatches. */
export function StoreHydrator() {
  useEffect(() => {
    useCart.persist.rehydrate();
    useCheckout.persist.rehydrate();
    // Live daily stock: load now, then every minute and whenever the tab regains focus
    const loadStock = () => useStock.getState().load();
    loadStock();
    const timer = setInterval(loadStock, 60_000);
    const onVisible = () => document.visibilityState === "visible" && loadStock();
    document.addEventListener("visibilitychange", onVisible);
    // keep tabs in sync
    const onStorage = (e: StorageEvent) => {
      if (e.key === "bh-cart") useCart.persist.rehydrate();
      if (e.key === "bh-checkout") useCheckout.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("storage", onStorage);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);
  return null;
}
