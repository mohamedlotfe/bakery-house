"use client";
import { createContext, useContext, useMemo } from "react";
import { dictionaries, dirOf, formatNumber, formatPrice, localePath, type Dictionary, type Locale } from "./config";

type I18n = {
  locale: Locale;
  dir: "rtl" | "ltr";
  t: Dictionary;
  price: (n: number) => string;
  num: (n: number) => string;
  href: (path: string) => string;
};

const Ctx = createContext<I18n | null>(null);

export function I18nProvider({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const value = useMemo<I18n>(
    () => ({
      locale,
      dir: dirOf(locale),
      t: dictionaries[locale],
      price: (n) => formatPrice(n, locale),
      num: (n) => formatNumber(n, locale),
      href: (p) => localePath(locale, p),
    }),
    [locale],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n(): I18n {
  const v = useContext(Ctx);
  if (!v) throw new Error("useI18n must be used inside I18nProvider");
  return v;
}
