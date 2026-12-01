"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { OrderSnapshot } from "@/lib/order";

export type Details = { name: string; phone: string; address: string; notes: string };
export type Step = "cart" | "details" | "payment" | "success";

type CheckoutState = {
  details: Details;
  step: Step;
  ref: string | null;
  lastOrder: OrderSnapshot | null;
  hydrated: boolean;
  setDetails: (d: Partial<Details>) => void;
  setStep: (s: Step) => void;
  setRef: (r: string | null) => void;
  setLastOrder: (o: OrderSnapshot | null) => void;
};

/**
 * Checkout progress and the last sent order are kept in this browser only
 * (localStorage). Nothing is sent to a server.
 */
export const useCheckout = create<CheckoutState>()(
  persist(
    (set) => ({
      details: { name: "", phone: "", address: "", notes: "" },
      step: "cart",
      ref: null,
      lastOrder: null,
      hydrated: false,
      setDetails: (d) => set((s) => ({ details: { ...s.details, ...d } })),
      setStep: (step) => set({ step }),
      setRef: (ref) => set({ ref }),
      setLastOrder: (lastOrder) => set({ lastOrder }),
    }),
    {
      name: "bh-checkout",
      version: 1,
      skipHydration: true,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ details: s.details, step: s.step, ref: s.ref, lastOrder: s.lastOrder }),
      onRehydrateStorage: () => () => useCheckout.setState({ hydrated: true }),
    },
  ),
);
