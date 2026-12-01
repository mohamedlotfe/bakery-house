import { Cake, Coffee, Cookie } from "@phosphor-icons/react/dist/ssr";
import type { Product } from "@/data/menu";
import { cn } from "@/lib/cn";

type Props = {
  product: Product;
  alt: string;
  /** CSS sizes attribute, e.g. "(min-width: 768px) 33vw, 80vw" */
  sizes: string;
  className?: string;
  priority?: boolean;
  fallbackLabel?: string;
};

export function ProductImage({ product, alt, sizes, className, priority, fallbackLabel }: Props) {
  const image = product.image;
  if (!image) {
    const Icon = product.id.includes("coffee") ? Coffee : product.id.includes("candy") || product.id.includes("nuts") ? Cookie : Cake;
    return (
      <div
        role="img"
        aria-label={fallbackLabel ? `${alt}. ${fallbackLabel}` : alt}
        className={cn("flex items-center justify-center bg-brand-50 text-brand-600", className)}
      >
        <Icon size={32} weight="duotone" aria-hidden />
      </div>
    );
  }
  const src = (w: number) => `/images/products/${image.name}-${w}.webp`;
  const largest = image.widths[image.widths.length - 1];
  return (
    // eslint-disable-next-line @next/next/no-img-element -- images are pre-optimized webp with srcset (static export)
    <img
      src={src(image.widths[0])}
      srcSet={image.widths.map((w) => `${src(w)} ${w}w`).join(", ")}
      sizes={sizes}
      alt={alt}
      width={largest}
      height={Math.round(largest / image.ratio)}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={cn("object-cover bg-brand-50", className)}
    />
  );
}
