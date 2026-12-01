"use client";
import { create } from "zustand";

type Toast = { id: number; message: string; action?: { label: string; href: string } };

type UIState = {
  sheetProductId: string | null;
  openSheet: (id: string) => void;
  closeSheet: () => void;
  toast: Toast | null;
  showToast: (message: string, action?: Toast["action"]) => void;
  hideToast: () => void;
  /** Payment screenshot kept in memory only, never uploaded or persisted. */
  screenshot: File | null;
  setScreenshot: (f: File | null) => void;
};

let toastTimer: ReturnType<typeof setTimeout> | undefined;

export const useUI = create<UIState>()((set) => ({
  sheetProductId: null,
  openSheet: (id) => set({ sheetProductId: id }),
  closeSheet: () => set({ sheetProductId: null }),
  toast: null,
  showToast: (message, action) => {
    clearTimeout(toastTimer);
    set({ toast: { id: Date.now(), message, action } });
    toastTimer = setTimeout(() => set({ toast: null }), 3200);
  },
  hideToast: () => set({ toast: null }),
  screenshot: null,
  setScreenshot: (screenshot) => set({ screenshot }),
}));
