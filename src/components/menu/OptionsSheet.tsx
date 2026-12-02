"use client";
import { useEffect, useRef, useState } from "react";
import { X } from "@phosphor-icons/react";
import { getProduct, type Product } from "@/data/menu";
import { optionPrices } from "@/data/prices";
import { useI18n } from "@/i18n/provider";
import { invalidGroups, unitPrice, type Selections } from "@/lib/pricing";
import { useCart, useProductQty } from "@/store/cart";
import { useRemaining } from "@/store/stock";
import { business } from "@/config/business";
import { useUI } from "@/store/ui";
import { cn } from "@/lib/cn";
import { ProductImage } from "../ui/ProductImage";
import { QuantityStepper } from "../ui/QuantityStepper";
import { Button } from "../ui/Button";

/** Product options picker: bottom sheet on phones, centered dialog on larger screens. */
export function OptionsSheet() {
  const id = useUI((s) => s.sheetProductId);
  const close = useUI((s) => s.closeSheet);
  const product = id ? getProduct(id) : undefined;
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (product && !d.open) d.showModal();
    if (!product && d.open) d.close();
  }, [product]);

  return (
    <dialog
      ref={ref}
      className="sheet open:flex items-end justify-center md:items-center"
      onClose={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      aria-labelledby="sheet-title"
    >
      {product && <SheetBody key={product.id} product={product} onDone={close} />}
    </dialog>
  );
}

function SheetBody({ product, onDone }: { product: Product; onDone: () => void }) {
  const { t, locale, price } = useI18n();
  const add = useCart((s) => s.add);
  const showToast = useUI((s) => s.showToast);
  const { href } = useI18n();
  const [selections, setSelections] = useState<Selections>({});
  const [qty, setQty] = useState(1);
  const remaining = useRemaining(product.id);
  const inCart = useProductQty(product.id);
  const room = remaining === undefined ? Infinity : Math.max(0, remaining - inCart);
  const [showErrors, setShowErrors] = useState(false);
  const groups = product.options ?? [];
  const bad = invalidGroups(product, selections);
  const unit = unitPrice(product, selections);
  const bodyRef = useRef<HTMLDivElement>(null);

  function toggle(groupId: string, choiceId: string, kind: "single" | "multi", max: number) {
    setSelections((prev) => {
      const cur = prev[groupId] ?? [];
      let next: string[];
      if (kind === "single") next = cur.includes(choiceId) ? [] : [choiceId];
      else if (cur.includes(choiceId)) next = cur.filter((c) => c !== choiceId);
      else next = cur.length >= max ? cur : [...cur, choiceId];
      return { ...prev, [groupId]: next };
    });
  }

  function submit() {
    if (qty > room) {
      showToast(t.menu.limitReached(Number.isFinite(room) ? room : 0, product.name[locale]));
      return;
    }
    if (bad.length) {
      setShowErrors(true);
      const el = bodyRef.current?.querySelector<HTMLElement>(`[data-group="${bad[0]}"]`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      el?.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true });
      return;
    }
    add(product.id, selections, qty);
    onDone();
    showToast(t.toast.added(product.name[locale]), { label: t.toast.viewCart, href: href("/checkout/") });
  }

  const showBanner = product.image && !product.image.lowRes;

  return (
    <div className="relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-cream md:max-w-lg md:rounded-3xl animate-sheet md:animate-pop">
      <button
        type="button"
        onClick={onDone}
        aria-label={t.common.close}
        className="absolute end-3 top-3 z-10 inline-flex size-11 items-center justify-center rounded-full bg-white/90 text-brand-900 backdrop-blur hover:bg-white"
      >
        <X size={20} weight="bold" aria-hidden />
      </button>

      <div ref={bodyRef} className="overflow-y-auto overscroll-contain">
        {showBanner && (
          <ProductImage product={product} alt={product.name[locale]} sizes="(min-width: 768px) 512px, 100vw" className="aspect-[16/10] w-full" />
        )}
        <div className="flex flex-col gap-6 p-4 pb-6">
          <div className="flex gap-3">
            {!showBanner && (
              <ProductImage product={product} alt={product.name[locale]} sizes="96px" className="size-20 shrink-0 rounded-2xl" />
            )}
            <div className="flex flex-col gap-1 pe-12">
              <h2 id="sheet-title" className="heading-6 text-brand-900">{product.name[locale]}</h2>
              <p className="body-6 text-muted">{product.description[locale]}</p>
              <p className="body-4 text-brand-800">{price(unitPrice(product))}</p>
              {Number.isFinite(room) && room <= business.stock.lowStockThreshold && (
                <p className="caption-3 text-warning">{t.menu.limitReached(room, product.name[locale])}</p>
              )}
            </div>
          </div>

          {groups.map((g) => {
            const chosen = selections[g.id] ?? [];
            const invalid = showErrors && bad.includes(g.id);
            const hint = g.kind === "single" ? t.product.chooseOne : g.min > 1 ? t.product.chooseBetween(g.min, g.max) : t.product.chooseUpTo(g.max);
            const useRadio = g.kind === "single" && g.min > 0;
            return (
              <fieldset
                key={g.id}
                data-group={g.id}
                aria-invalid={invalid || undefined}
                aria-describedby={invalid ? `${g.id}-err` : `${g.id}-hint`}
                className={cn("flex flex-col gap-3 rounded-2xl border bg-white p-3", invalid ? "border-danger" : "border-line")}
              >
                <legend className="sr-only">{g.name[locale]}</legend>
                <div className="flex items-center justify-between gap-2" aria-hidden>
                  <span className="title-3 text-brand-900">{g.name[locale]}</span>
                  <span className={cn("rounded-full px-2 py-0.5 caption-4", g.min > 0 ? "bg-brand-100 text-brand-800" : "bg-cream text-muted")}>
                    {g.min > 0 ? t.product.required : t.product.optional}
                  </span>
                </div>
                <p id={`${g.id}-hint`} className="caption-5 text-muted -mt-2">{hint}</p>
                <div className="grid grid-cols-2 gap-2">
                  {g.choices.map((c) => {
                    const checked = chosen.includes(c.id);
                    const full = g.kind === "multi" && !checked && chosen.length >= g.max;
                    const extra = c.priceId ? optionPrices[c.priceId].egp : 0;
                    return (
                      <label
                        key={c.id}
                        className={cn(
                          "flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 body-5 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                          checked ? "border-brand-700 bg-brand-50 text-brand-900" : "border-line text-ink hover:bg-brand-50",
                          full && "opacity-50 cursor-not-allowed",
                          "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-700",
                        )}
                      >
                        <input
                          type={useRadio ? "radio" : "checkbox"}
                          name={`${product.id}-${g.id}`}
                          className="size-4 shrink-0 accent-brand-700"
                          checked={checked}
                          disabled={full}
                          onChange={() => toggle(g.id, c.id, g.kind, g.max)}
                        />
                        <span className="flex-1">{c.name[locale]}</span>
                        {extra > 0 && <span className="caption-4 text-muted">{t.product.extraPrice(price(extra))}</span>}
                      </label>
                    );
                  })}
                </div>
                {invalid && (
                  <p id={`${g.id}-err`} className="caption-4 text-danger">{t.product.groupError}</p>
                )}
              </fieldset>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-3 border-t border-line bg-cream p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <QuantityStepper value={qty} max={Number.isFinite(room) ? Math.max(1, room) : undefined} onChange={(n) => setQty(Math.max(1, n))} />
        <Button className={cn("flex-1", bad.length > 0 && "opacity-80")} onClick={submit}>
          <span>{t.product.addToCart}</span>
          <span aria-hidden>·</span>
          <span>{price(unit * qty)}</span>
        </Button>
      </div>
      {showErrors && bad.length > 0 && (
        <p role="alert" className="sr-only">{t.product.completeChoices}</p>
      )}
    </div>
  );
}
