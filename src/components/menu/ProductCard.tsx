"use client";
import type { Product } from "@/data/menu";
import { useI18n } from "@/i18n/provider";
import { ProductImage } from "../ui/ProductImage";
import { AddControl } from "./AddControl";
import { PriceTag } from "./PriceTag";

/** Large photo card used on the landing page. */
export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const { locale } = useI18n();
  return (
    <article className="group flex h-full flex-col rounded-3xl border border-line bg-white p-2">
      <div className="overflow-hidden rounded-2xl">
        <ProductImage
          product={product}
          alt={product.name[locale]}
          sizes="(min-width: 1024px) 360px, (min-width: 768px) 45vw, 75vw"
          priority={priority}
          className="aspect-[4/5] w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <h3 className="title-2 text-brand-900">{product.name[locale]}</h3>
        <p className="body-6 text-muted line-clamp-2">{product.description[locale]}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <PriceTag product={product} />
          <AddControl product={product} compact />
        </div>
      </div>
    </article>
  );
}
