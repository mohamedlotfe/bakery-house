import { ar, type Dictionary } from "./ar";
import { en } from "./en";

export type Locale = "ar" | "en";
export const defaultLocale: Locale = "ar";
export const locales: Locale[] = ["ar", "en"];
export const LOCALE_STORAGE_KEY = "bh-locale";

export const dictionaries: Record<Locale, Dictionary> = { ar, en };

export const dirOf = (locale: Locale) => (locale === "ar" ? "rtl" : "ltr");

/** Arabic lives at "/", English under "/en". */
export function localePath(locale: Locale, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (locale === "ar") return clean;
  return clean === "/" ? "/en/" : `/en${clean}`;
}

/** Converts a path of one locale to the same page in the other locale. */
export function switchLocalePath(pathname: string, to: Locale): string {
  const withoutEn = pathname.replace(/^\/en(?=\/|$)/, "") || "/";
  return localePath(to, withoutEn);
}

const numberLocale: Record<Locale, string> = { ar: "ar-EG", en: "en-EG" };

export function formatPrice(value: number, locale: Locale): string {
  return new Intl.NumberFormat(numberLocale[locale], {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(numberLocale[locale], { maximumFractionDigits: 0 }).format(value);
}

export type { Dictionary };
