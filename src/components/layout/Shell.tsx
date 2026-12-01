"use client";
import { I18nProvider } from "@/i18n/provider";
import type { Locale } from "@/i18n/config";
import { SiteHeader } from "./SiteHeader";
import { Footer } from "./Footer";
import { CartBar } from "./CartBar";
import { Toast } from "./Toast";
import { StoreHydrator } from "./StoreHydrator";
import { SkipLink } from "./SkipLink";
import { OptionsSheet } from "../menu/OptionsSheet";

export function Shell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <I18nProvider locale={locale}>
      <StoreHydrator />
      <SkipLink />
      <SiteHeader />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer />
      <CartBar />
      <Toast />
      <OptionsSheet />
    </I18nProvider>
  );
}
