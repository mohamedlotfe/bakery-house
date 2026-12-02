"use client";
import Link from "next/link";
import { UsersThree, WhatsappLogo } from "@phosphor-icons/react";
import { useI18n } from "@/i18n/provider";
import { business } from "@/config/business";
import { SocialIcon } from "./SocialIcon";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

export function Footer() {
  const { t, href } = useI18n();
  const link = "hover:text-brand-800 transition-colors duration-300";

  return (
    <footer className="mt-24 bg-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:grid-cols-2 md:px-6 lg:grid-cols-4">
        <div className="flex flex-col gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo-sm.png" alt={business.brandName} width={248} height={206} className="h-20 w-auto self-start" loading="lazy" />
          <p className="body-6 text-muted max-w-xs">{t.footer.tagline}</p>
          <a {...ext} href={`https://wa.me/${business.whatsappNumber}`} className="inline-flex items-center gap-2 self-start rounded-full bg-success-bg px-3 py-2 button-sm text-success hover:bg-success/15">
            <WhatsappLogo size={20} aria-hidden />
            <span>{t.footer.chatUs}</span>
            <span className="ltr">{business.whatsappDisplay}</span>
          </a>
        </div>

        <nav aria-label={t.footer.explore} className="flex flex-col gap-3">
          <h2 className="title-4 text-brand-900">{t.footer.explore}</h2>
          <ul className="flex flex-col gap-2 body-6 text-muted">
            <li><Link className={link} href={href("/")}>{t.nav.home}</Link></li>
            <li><Link className={link} href={href("/menu/")}>{t.nav.menu}</Link></li>
            <li><Link className={link} href={`${href("/")}#how`}>{t.nav.howToOrder}</Link></li>
            <li><Link className={link} href={`${href("/")}#faq`}>{t.nav.faq}</Link></li>
            <li><Link className={link} href={href("/checkout/")}>{t.nav.cart}</Link></li>
          </ul>
        </nav>

        {business.social.length > 0 && (
          <div className="flex flex-col gap-3">
            <h2 className="title-4 text-brand-900">{t.footer.follow}</h2>
            <ul className="flex flex-col gap-2">
              {business.social.map((s) => (
                <li key={s.id}>
                  <a {...ext} href={s.url} aria-label={`${s.label}: ${s.handle}`} className="inline-flex items-center gap-2 body-5 text-brand-800 hover:text-brand-900">
                    <span className="flex size-9 items-center justify-center rounded-full border border-line">
                      <SocialIcon id={s.id} size={18} />
                    </span>
                    <span className="ltr">@{s.handle}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {business.whatsappGroups.length > 0 && (
          <div className="flex flex-col gap-3">
            <h2 className="title-4 text-brand-900">{t.footer.groups}</h2>
            <p className="caption-2 text-muted">{t.footer.groupsHint}</p>
            <div className="flex flex-wrap gap-2">
              {business.whatsappGroups.map((url, i) => (
                <a key={url} {...ext} href={url} className="inline-flex min-h-10 items-center gap-2 rounded-full border border-line px-3 py-2 button-sm text-brand-800 hover:bg-brand-50">
                  <UsersThree size={18} aria-hidden />
                  {t.footer.group(i + 1)}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 caption-5 text-muted sm:flex-row sm:items-center sm:justify-between md:px-6">
          <p><bdi className="ltr">© {new Date().getFullYear()} {business.brandName}</bdi> · {t.footer.rights}</p>
          <div className="flex gap-4">
            <Link className={link} href={href("/privacy/")}>{t.footer.privacy}</Link>
            <Link className={link} href={href("/terms/")}>{t.footer.terms}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
