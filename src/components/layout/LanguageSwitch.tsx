"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe } from "@phosphor-icons/react";
import { useI18n } from "@/i18n/provider";
import { LOCALE_STORAGE_KEY, switchLocalePath } from "@/i18n/config";
import { cn } from "@/lib/cn";

export function LanguageSwitch({ className, onNavigate }: { className?: string; onNavigate?: () => void }) {
  const { locale, t } = useI18n();
  const pathname = usePathname() || "/";
  const to = locale === "ar" ? "en" : "ar";
  return (
    <Link
      href={switchLocalePath(pathname, to)}
      hrefLang={to}
      lang={to}
      aria-label={t.nav.switchToLabel}
      onClick={() => {
        try {
          localStorage.setItem(LOCALE_STORAGE_KEY, to);
        } catch {}
        onNavigate?.();
      }}
      className={cn(
        "inline-flex min-h-10 items-center gap-1 rounded-full px-3 py-2 button-sm text-brand-800",
        "transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-brand-50 active:scale-[0.98]",
        className,
      )}
    >
      <Globe size={18} aria-hidden />
      <span>{t.nav.switchTo}</span>
    </Link>
  );
}
