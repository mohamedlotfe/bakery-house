"use client";
import { useEffect, useRef, useState } from "react";
import { categories, products } from "@/data/menu";
import { useI18n } from "@/i18n/provider";
import { cn } from "@/lib/cn";
import { MenuItem } from "./MenuItem";

export function MenuPage() {
  const { t, locale } = useI18n();
  const [active, setActive] = useState(categories[0].id);
  const chipsRef = useRef<HTMLDivElement>(null);
  const lockRef = useRef(false);

  // Scroll spy: highlight the category currently in view
  useEffect(() => {
    const sections = categories
      .map((c) => document.getElementById(`cat-${c.id}`))
      .filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        if (lockRef.current) return;
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id.replace("cat-", "") as typeof active);
      },
      { rootMargin: "-160px 0px -55% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  // Keep the active chip visible in the horizontal chip bar (without scrolling the page)
  useEffect(() => {
    const bar = chipsRef.current;
    const chip = bar?.querySelector<HTMLElement>(`[data-cat="${active}"]`);
    if (!bar || !chip) return;
    const barRect = bar.getBoundingClientRect();
    const chipRect = chip.getBoundingClientRect();
    const delta = chipRect.left + chipRect.width / 2 - (barRect.left + barRect.width / 2);
    bar.scrollBy({ left: delta, behavior: "smooth" });
  }, [active]);

  function jump(id: typeof active) {
    setActive(id);
    lockRef.current = true;
    document.getElementById(`cat-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => (lockRef.current = false), 900);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-32 pt-28 md:px-6 md:pt-32">
      <header className="flex flex-col gap-2">
        <p className="caption-3 text-brand-700">{t.menu.eyebrow}</p>
        <h1 className="heading-3 md:heading-2 text-brand-900">{t.menu.title}</h1>
        <p className="body-3 text-muted">{t.menu.subtitle}</p>
      </header>

      <div className="mt-6 lg:mt-10 lg:grid lg:grid-cols-[220px_1fr] lg:gap-10">
        <nav aria-label={t.menu.categories} className="sticky top-20 z-20 -mx-4 bg-cream/90 px-4 py-3 backdrop-blur md:top-24 lg:mx-0 lg:self-start lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
          <div ref={chipsRef} className="no-scrollbar flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
            {categories.map((c) => (
              <a
                key={c.id}
                href={`#cat-${c.id}`}
                data-cat={c.id}
                aria-current={active === c.id ? "true" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  jump(c.id);
                }}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-2 title-4 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:rounded-2xl",
                  active === c.id ? "border-brand-700 bg-brand-700 text-cream" : "border-line bg-white text-brand-900 hover:bg-brand-50",
                )}
              >
                {c.name[locale]}
              </a>
            ))}
          </div>
        </nav>

        <div className="mt-4 flex flex-col gap-12 lg:mt-0">
          {categories.map((c) => {
            const items = products.filter((p) => p.categoryId === c.id);
            if (!items.length) return null;
            return (
              <section key={c.id} id={`cat-${c.id}`} aria-labelledby={`h-${c.id}`} className="scroll-mt-40 lg:scroll-mt-28">
                <h2 id={`h-${c.id}`} className="heading-6 text-brand-900">{c.name[locale]}</h2>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {items.map((p) => (
                    <MenuItem key={p.id} product={p} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
