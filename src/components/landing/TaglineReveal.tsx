"use client";
import { useEffect, useRef } from "react";
import { useI18n } from "@/i18n/provider";

/**
 * Large tagline whose words turn from muted to full color one at a time
 * as they cross a trigger line. One scroll listener, throttled with rAF.
 */
export function TaglineReveal() {
  const { t } = useI18n();
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const words = Array.from(root.querySelectorAll<HTMLElement>("[data-word]"));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      words.forEach((w) => (w.style.opacity = "1"));
      return;
    }
    let frame = 0;
    let lastActive = -1;
    const update = () => {
      frame = 0;
      const trigger = window.innerHeight * 0.65;
      let active = -1;
      words.forEach((w, i) => {
        if (w.getBoundingClientRect().top < trigger) active = i;
      });
      // Words activate in reading order and stay active (no replay on scroll up)
      if (active > lastActive) {
        for (let i = lastActive + 1; i <= active; i++) words[i].style.opacity = "1";
        lastActive = active;
        if (lastActive === words.length - 1) window.removeEventListener("scroll", onScroll);
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  let index = 0;
  return (
    <section aria-label={t.tagline.lines.join(" ")} className="px-4 py-24 md:py-32">
      <p ref={ref} aria-hidden className="mx-auto max-w-[680px] text-center heading-3 md:heading-2 lg:heading-1 text-brand-900">
        {t.tagline.lines.map((line, li) => (
          <span key={li} className="block">
            {line.split(" ").map((word) => {
              const i = index++;
              return (
                <span key={i}>
                  <span
                    data-word
                    className="opacity-30 transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  >
                    {word}
                  </span>{" "}
                </span>
              );
            })}
          </span>
        ))}
      </p>
    </section>
  );
}
