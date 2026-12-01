"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag } from "@phosphor-icons/react";
import { useI18n } from "@/i18n/provider";
import { useCart } from "@/store/cart";
import { computeTotals } from "@/lib/pricing";

/** Sticky cart summary shown while browsing once the cart has items. */
export function CartBar() {
  const { t, price, num, href } = useI18n();
  const pathname = usePathname() || "/";
  const hydrated = useCart((s) => s.hydrated);
  const lines = useCart((s) => s.lines);
  if (!hydrated || pathname.includes("/checkout") || pathname.includes("/privacy") || pathname.includes("/terms")) return null;
  const totals = computeTotals(lines);
  if (totals.itemsCount === 0) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:pb-6">
      <Link
        href={href("/checkout/")}
        className="pointer-events-auto mx-auto flex max-w-md items-center gap-3 rounded-full bg-brand-700 py-2 ps-2 pe-4 text-cream shadow-[0_16px_32px_-12px_rgb(79_33_39/0.55)] transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-brand-800 active:scale-[0.98] animate-pop"
      >
        <span className="relative flex size-10 items-center justify-center rounded-full bg-brand-800">
          <ShoppingBag size={20} aria-hidden />
          <span className="absolute -top-1 -end-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-cream px-1 caption-3 text-brand-800">
            {num(totals.itemsCount)}
          </span>
        </span>
        <span className="flex flex-col">
          <span className="button-md">{t.cart.viewCart}</span>
          <span className="caption-5 text-brand-100">{t.cart.items(totals.itemsCount)}</span>
        </span>
        <span className="ms-auto body-1">{price(totals.subtotal)}</span>
      </Link>
    </div>
  );
}
