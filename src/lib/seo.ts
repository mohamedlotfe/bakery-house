import type { Metadata } from "next";
import { business } from "@/config/business";
import { dictionaries, localePath, type Locale } from "@/i18n/config";
import { featuredIds, getProduct } from "@/data/menu";
import { productPrices } from "@/data/prices";

/** Shared metadata for a locale's root layout. */
export function layoutMetadata(locale: Locale): Metadata {
  const t = dictionaries[locale].meta;
  return {
    metadataBase: new URL(business.siteUrl),
    title: { default: t.title, template: t.titleTemplate },
    description: t.description,
    applicationName: business.brandName,
    icons: { icon: "/favicon.ico", apple: "/apple-icon.png" },
    openGraph: {
      type: "website",
      siteName: business.brandName,
      locale: locale === "ar" ? "ar_EG" : "en_EG",
      alternateLocale: locale === "ar" ? "en_EG" : "ar_EG",
      images: [{ url: "/og.jpg", width: 1200, height: 630, alt: business.brandName }],
    },
    twitter: { card: "summary_large_image", images: ["/og.jpg"] },
  };
}

/** Per page metadata with canonical and hreflang alternates. */
export function pageMetadata(
  locale: Locale,
  path: string,
  opts: { title?: string; description?: string; noindex?: boolean } = {},
): Metadata {
  const t = dictionaries[locale].meta;
  const title = opts.title;
  const description = opts.description ?? t.description;
  return {
    ...(title ? { title } : { title: { absolute: t.title } }),
    description,
    alternates: {
      canonical: localePath(locale, path),
      languages: { ar: localePath("ar", path), en: localePath("en", path), "x-default": localePath("ar", path) },
    },
    openGraph: { title: title ?? t.title, description, url: localePath(locale, path) },
    robots: opts.noindex ? { index: false, follow: true } : undefined,
  };
}

/** JSON-LD for the landing page: Bakery + FAQ. */
export function landingJsonLd(locale: Locale) {
  const d = dictionaries[locale];
  const url = new URL(localePath(locale, "/"), business.siteUrl).toString();
  return [
    {
      "@context": "https://schema.org",
      "@type": "Bakery",
      name: business.brandName,
      alternateName: business.brandNameAr,
      url,
      image: new URL("/og.jpg", business.siteUrl).toString(),
      logo: new URL("/images/logo.png", business.siteUrl).toString(),
      telephone: "+" + business.whatsappNumber,
      priceRange: "EGP",
      servesCuisine: ["Bakery", "Desserts"],
      paymentAccepted: "Vodafone Cash",
      currenciesAccepted: "EGP",
      areaServed: { "@type": "City", name: locale === "ar" ? "حوش عيسى" : "Hosh Essa", containedInPlace: { "@type": "Country", name: "Egypt" } },
      sameAs: business.social.map((s) => s.url),
      hasMenu: new URL(localePath(locale, "/menu/"), business.siteUrl).toString(),
      makesOffer: featuredIds.map((id) => {
        const p = getProduct(id)!;
        return {
          "@type": "Offer",
          price: productPrices[p.id].egp,
          priceCurrency: "EGP",
          itemOffered: { "@type": "Product", name: p.name[locale], description: p.description[locale] },
        };
      }),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: d.faq.items.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];
}
