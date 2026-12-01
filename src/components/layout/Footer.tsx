"use client";
import Link from "next/link";
import { FacebookLogo, InstagramLogo, WhatsappLogo } from "@phosphor-icons/react";
import { useI18n } from "@/i18n/provider";
import { business } from "@/config/business";

export function Footer() {
  const { t, href } = useI18n();
  const social = [
    business.social.facebook && { href: business.social.facebook, label: "Facebook", Icon: FacebookLogo },
    business.social.instagram && { href: business.social.instagram, label: "Instagram", Icon: InstagramLogo },
  ].filter(Boolean) as { href: string; label: string; Icon: typeof FacebookLogo }[];

  return (
    <footer className="mt-24 bg-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:grid-cols-2 md:px-6 lg:grid-cols-4">
        <div className="flex flex-col gap-4 sm:col-span-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo-sm.png" alt={business.brandName} width={248} height={206} className="h-20 w-auto self-start" loading="lazy" />
          <p className="body-6 text-muted max-w-xs">{t.footer.tagline}</p>
        </div>
        <nav aria-label={t.footer.explore} className="flex flex-col gap-3">
          <h2 className="title-4 text-brand-900">{t.footer.explore}</h2>
          <ul className="flex flex-col gap-2 body-6 text-muted">
            <li><Link className="hover:text-brand-800" href={href("/")}>{t.nav.home}</Link></li>
            <li><Link className="hover:text-brand-800" href={href("/menu/")}>{t.nav.menu}</Link></li>
            <li><Link className="hover:text-brand-800" href={`${href("/")}#how`}>{t.nav.howToOrder}</Link></li>
            <li><Link className="hover:text-brand-800" href={`${href("/")}#faq`}>{t.nav.faq}</Link></li>
            <li><Link className="hover:text-brand-800" href={href("/checkout/")}>{t.nav.cart}</Link></li>
          </ul>
        </nav>
        <div className="flex flex-col gap-3">
          <h2 className="title-4 text-brand-900">{t.footer.contact}</h2>
          <a
            href={`https://wa.me/${business.whatsappNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 body-5 text-brand-800 hover:text-brand-900"
          >
            <WhatsappLogo size={20} aria-hidden />
            <span>{t.footer.whatsapp}:</span>
            <span className="ltr">{business.whatsappDisplay}</span>
          </a>
          {social.length > 0 && (
            <div className="flex flex-col gap-2">
              <h3 className="caption-4 text-muted">{t.footer.follow}</h3>
              <div className="flex gap-2">
                {social.map(({ href: h, label, Icon }) => (
                  <a key={label} href={h} target="_blank" rel="noopener noreferrer" aria-label={label}
                    className="inline-flex size-10 items-center justify-center rounded-full border border-line text-brand-800 hover:bg-brand-50">
                    <Icon size={20} aria-hidden />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 caption-5 text-muted sm:flex-row sm:items-center sm:justify-between md:px-6">
          <p><bdi className="ltr">© {new Date().getFullYear()} {business.brandName}</bdi> · {t.footer.rights}</p>
          <div className="flex gap-4">
            <Link className="hover:text-brand-800" href={href("/privacy/")}>{t.footer.privacy}</Link>
            <Link className="hover:text-brand-800" href={href("/terms/")}>{t.footer.terms}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
