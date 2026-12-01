"use client";
import type { Product } from "@/data/menu";
import { useI18n } from "@/i18n/provider";
import { cn } from "@/lib/cn";
import { ProductImage } from "../ui/ProductImage";
import { AddControl } from "./AddControl";
import { AvailabilityBadge, PriceTag } from "./PriceTag";

/** Compact row used on the menu page, like a food ordering app. */
export function MenuItem({ product }: { product: Product }) {
  const { t, locale } = useI18n();
  const soldOut = product.availability === "soldOut";
  return (
    <article className={cn("flex gap-3 rounded-3xl border border-line bg-white p-3", soldOut && "opacity-60")}>
      <ProductImage
        product={product}
        alt={product.name[locale]}
        sizes="112px"
        fallbackLabel={t.menu.noPhoto}
        className="size-24 shrink-0 rounded-xl sm:size-28"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3 className="title-3 text-brand-900">{product.name[locale]}</h3>
        <p className="body-6 text-muted line-clamp-2">{product.description[locale]}</p>
        <AvailabilityBadge product={product} />
        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <PriceTag product={product} />
          <AddControl product={product} />
        </div>
      </div>
    </article>
  );
}
