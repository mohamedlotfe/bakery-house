"use client";
import type { Product } from "@/data/menu";
import { business } from "@/config/business";
import { useI18n } from "@/i18n/provider";
import { basePrice, isPlaceholderPrice } from "@/lib/pricing";
import { cn } from "@/lib/cn";
import { useRemaining } from "@/store/stock";

export function PriceTag({ product, className }: { product: Product; className?: string }) {
  const { t, price } = useI18n();
  const placeholder = business.showPlaceholderPriceTag && isPlaceholderPrice(product);
  return (
    <span className={cn("flex flex-col", className)}>
      <span className="body-1 text-brand-800">{price(basePrice(product))}</span>
      {placeholder && <span className="caption-5 text-warning">{t.menu.estimatedPrice}</span>}
    </span>
  );
}

export function AvailabilityBadge({ product }: { product: Product }) {
  const { t } = useI18n();
  const remaining = useRemaining(product.id);
  if (product.availability === "available" && remaining !== undefined) {
    if (remaining === 0) {
      return (
        <span className="inline-flex items-center gap-1 caption-4 text-danger">
          <span className="size-2 rounded-full bg-danger" aria-hidden />
          {t.menu.availability.soldOut}
        </span>
      );
    }
    if (remaining <= business.stock.lowStockThreshold) {
      return (
        <span className="inline-flex items-center gap-1 caption-3 text-warning">
          <span className="size-2 rounded-full bg-warning" aria-hidden />
          {t.menu.left(remaining)}
        </span>
      );
    }
  }
  const map = {
    available: "bg-success",
    soldOut: "bg-danger",
    preorder: "bg-warning",
  } as const;
  return (
    <span className="inline-flex items-center gap-1 caption-4 text-muted">
      <span className={cn("size-2 rounded-full", map[product.availability])} aria-hidden />
      {t.menu.availability[product.availability]}
    </span>
  );
}
