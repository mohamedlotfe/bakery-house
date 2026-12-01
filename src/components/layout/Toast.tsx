"use client";
import Link from "next/link";
import { CheckCircle } from "@phosphor-icons/react";
import { useUI } from "@/store/ui";

export function Toast() {
  const toast = useUI((s) => s.toast);
  const hide = useUI((s) => s.hideToast);
  return (
    <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 top-20 z-[60] flex justify-center px-3 md:top-24">
      {toast && (
        <div
          key={toast.id}
          className="pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl border border-line bg-white py-2 ps-3 pe-2 shadow-[0_16px_32px_-16px_rgb(79_33_39/0.45)] animate-pop"
        >
          <CheckCircle size={22} weight="fill" className="shrink-0 text-success" aria-hidden />
          <p className="body-5 text-ink">{toast.message}</p>
          {toast.action && (
            <Link href={toast.action.href} onClick={hide} className="ms-auto shrink-0 rounded-full px-3 py-2 button-sm text-brand-700 hover:bg-brand-50">
              {toast.action.label}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
