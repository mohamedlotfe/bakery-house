"use client";
import Link from "next/link";
import { ShoppingBag } from "@phosphor-icons/react";
import { useI18n } from "@/i18n/provider";
import { useCart } from "@/store/cart";
import { cn } from "@/lib/cn";

export function CartButton({ className }: { className?: string }) {
  const { t, num, href } = useI18n();
  const hydrated = useCart((s) => s.hydrated);
  const count = useCart((s) => s.lines.reduce((n, l) => n + l.qty, 0));
  const show = hydrated && count > 0;
  return (
    <Link
      href={href("/checkout/")}
      aria-label={show ? `${t.nav.cart}, ${t.cart.items(count)}` : t.nav.cart}
      className={cn(
        "relative inline-flex size-11 items-center justify-center rounded-full bg-brand-700 text-cream",
        "transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-brand-800 active:scale-[0.98]",
        className,
      )}
    >
      <ShoppingBag size={22} aria-hidden />
      {show && (
        <span
          key={count}
          className="absolute -top-1 -end-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-cream px-1 caption-3 text-brand-800 border border-brand-200 animate-pop"
          aria-hidden
        >
          {num(count)}
        </span>
      )}
    </Link>
  );
}
