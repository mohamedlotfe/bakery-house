"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { clampQty, lineKey, MAX_QTY, type CartLine, type Selections } from "@/lib/pricing";
import { getProduct } from "@/data/menu";

type CartState = {
  lines: CartLine[];
  hydrated: boolean;
  add: (productId: string, selections?: Selections, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      hydrated: false,
      add: (productId, selections = {}, qty = 1) =>
        set((s) => {
          const key = lineKey(productId, selections);
          const existing = s.lines.find((l) => l.key === key);
          if (existing) {
            return {
              lines: s.lines.map((l) =>
                l.key === key ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l,
              ),
            };
          }
          return { lines: [...s.lines, { key, productId, selections, qty: clampQty(qty) }] };
        }),
      setQty: (key, qty) =>
        set((s) =>
          qty <= 0
            ? { lines: s.lines.filter((l) => l.key !== key) }
            : { lines: s.lines.map((l) => (l.key === key ? { ...l, qty: clampQty(qty) } : l)) },
        ),
      remove: (key) => set((s) => ({ lines: s.lines.filter((l) => l.key !== key) })),
      clear: () => set({ lines: [] }),
    }),
    {
      name: "bh-cart",
      version: 1,
      skipHydration: true,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines }),
      // Drop lines whose product no longer exists on the menu.
      merge: (persisted, current) => {
        const p = persisted as Partial<CartState> | undefined;
        const lines = (p?.lines ?? []).filter((l) => getProduct(l.productId) && l.qty > 0);
        return { ...current, lines };
      },
      onRehydrateStorage: () => () => useCart.setState({ hydrated: true }),
    },
  ),
);

/** Total quantity of a product across all its option variants. */
export const useProductQty = (productId: string) =>
  useCart((s) => s.lines.reduce((n, l) => (l.productId === productId ? n + l.qty : n), 0));
