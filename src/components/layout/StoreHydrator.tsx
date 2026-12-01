"use client";
import { useEffect } from "react";
import { useCart } from "@/store/cart";
import { useCheckout } from "@/store/checkout";

/** Loads the saved cart and checkout progress after the first render to avoid hydration mismatches. */
export function StoreHydrator() {
  useEffect(() => {
    useCart.persist.rehydrate();
    useCheckout.persist.rehydrate();
    // keep tabs in sync
    const onStorage = (e: StorageEvent) => {
      if (e.key === "bh-cart") useCart.persist.rehydrate();
      if (e.key === "bh-checkout") useCheckout.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  return null;
}
