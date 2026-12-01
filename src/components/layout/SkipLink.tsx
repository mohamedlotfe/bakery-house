"use client";
import { useI18n } from "@/i18n/provider";

export function SkipLink() {
  const { t } = useI18n();
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[70] focus:rounded-full focus:bg-brand-700 focus:px-3 focus:py-2 focus:text-cream"
    >
      {t.common.skipToContent}
    </a>
  );
}
