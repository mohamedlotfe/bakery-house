"use client";
import { create } from "zustand";
import { fetchStock } from "@/lib/api";
import type { StockMap } from "@/lib/stock";

type StockState = {
  /** Remaining units per product today; null while unknown (API unavailable). */
  remaining: StockMap | null;
  day: string | null;
  status: "idle" | "loading" | "ready" | "error";
  load: () => Promise<void>;
  setRemaining: (m: StockMap) => void;
};

let inflight: Promise<void> | null = null;

export const useStock = create<StockState>()((set) => ({
  remaining: null,
  day: null,
  status: "idle",
  load: () => {
    if (inflight) return inflight;
    set((s) => ({ status: s.remaining ? s.status : "loading" }));
    inflight = fetchStock()
      .then((d) => set({ remaining: d.remaining, day: d.day, status: "ready" }))
      .catch(() => set((s) => ({ status: s.remaining ? s.status : "error" })))
      .finally(() => {
        inflight = null;
      });
    return inflight;
  },
  setRemaining: (m) => set((s) => ({ remaining: { ...(s.remaining ?? {}), ...m }, status: "ready" })),
}));

/** Remaining units today for a product, or undefined when unknown. */
export const useRemaining = (productId: string) => useStock((s) => s.remaining?.[productId]);
