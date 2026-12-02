"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { WhatsappLogo } from "@phosphor-icons/react";
import { useI18n } from "@/i18n/provider";
import { business } from "@/config/business";
import { cn } from "@/lib/cn";
import { LanguageSwitch } from "./LanguageSwitch";
import { CartButton } from "./CartButton";
import { SocialIcon } from "./SocialIcon";
import { buttonClass } from "../ui/Button";

function stripLocale(p: string) {
  return (p.replace(/^\/en(?=\/|$)/, "") || "/").replace(/\/$/, "") || "/";
}

export function SiteHeader() {
  const { t, href, locale } = useI18n();
  const pathname = usePathname() || "/";
  const current = stripLocale(pathname);
  const [open, setOpen] = useState(false);

  const links = [
    { href: href("/"), label: t.nav.home, match: "/" },
    { href: href("/menu/"), label: t.nav.menu, match: "/menu" },
    { href: `${href("/")}#how`, label: t.nav.howToOrder },
    { href: `${href("/")}#faq`, label: t.nav.faq },
  ];

  // Lock page scroll while the mobile menu is open and close it on Escape
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Close the panel when the route changes (adjusting state during render)
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 md:pt-4">
        <nav
          aria-label={locale === "ar" ? "التنقل الرئيسي" : "Main navigation"}
          className="mx-auto flex max-w-5xl items-center justify-between gap-2 rounded-full border border-line bg-cream/80 py-1.5 ps-4 pe-1.5 backdrop-blur-xl shadow-[0_8px_24px_-16px_rgb(79_33_39/0.35)]"
        >
          <Link href={href("/")} className="flex shrink-0 items-center rounded-full" aria-label={business.brandName}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/logo-sm.png" alt="" width={124} height={103} className="h-10 w-auto" />
          </Link>

          <ul className="hidden items-center gap-1 md:flex">
            {links.map((l) => {
              const active = l.match !== undefined && l.match === current;
              return (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex min-h-10 items-center rounded-full px-3 py-2 title-4 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                      active ? "bg-brand-100 text-brand-900" : "text-muted hover:text-brand-900 hover:bg-brand-50",
                    )}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-1">
            <LanguageSwitch className="hidden sm:inline-flex" />
            <CartButton />
            <button
              type="button"
              className="relative inline-flex size-11 items-center justify-center rounded-full text-brand-800 hover:bg-brand-50 md:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
              onClick={() => setOpen((o) => !o)}
            >
              <span
                aria-hidden
                className={cn(
                  "absolute h-0.5 w-5 rounded-full bg-current transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  open ? "rotate-45" : "-translate-y-1",
                )}
              />
              <span
                aria-hidden
                className={cn(
                  "absolute h-0.5 w-5 rounded-full bg-current transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  open ? "-rotate-45" : "translate-y-1",
                )}
              />
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile menu: full height panel */}
      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-0 z-40 bg-cream/95 backdrop-blur-xl md:hidden animate-fade"
      >
        <div className="flex h-full flex-col px-6 pb-10 pt-28">
          <ul className="flex flex-col gap-2">
            {links.map((l, i) => {
              const active = l.match !== undefined && l.match === current;
              return (
                <li
                  key={l.label}
                  className="animate-pop"
                  style={{ animationDelay: `${Math.min(i * 60, 400)}ms`, animationFillMode: "both" }}
                >
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn("block rounded-2xl px-3 py-3 heading-5", active ? "text-brand-700" : "text-brand-900")}
                  >
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div
            className="mt-auto flex flex-col gap-3 animate-pop"
            style={{ animationDelay: "300ms", animationFillMode: "both" }}
          >
            <div className="flex justify-center gap-2">
              {business.social.map((s) => (
                <a
                  key={s.id}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${s.label}: ${s.handle}`}
                  className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-white text-brand-800 hover:bg-brand-50"
                >
                  <SocialIcon id={s.id} />
                </a>
              ))}
            </div>
            <Link href={href("/menu/")} onClick={() => setOpen(false)} className={buttonClass("primary", "lg", "w-full")}>
              {t.nav.orderNow}
            </Link>
            <div className="flex items-center justify-between">
              <LanguageSwitch onNavigate={() => setOpen(false)} />
              <a
                href={`https://wa.me/${business.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 py-2 button-sm text-brand-800 hover:bg-brand-50"
              >
                <WhatsappLogo size={20} aria-hidden />
                <span className="ltr">{business.whatsappDisplay}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
