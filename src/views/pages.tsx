/**
 * Page factories shared by the Arabic routes (app/(ar)) and English routes (app/(en)/en).
 * Each route file is a two line wrapper around these.
 */
import type { Locale } from "@/i18n/config";
import { dictionaries } from "@/i18n/config";
import { landingJsonLd, pageMetadata } from "@/lib/seo";
import { LandingPage } from "@/components/landing/LandingPage";
import { MenuPage } from "@/components/menu/MenuPage";
import { CheckoutFlow } from "@/components/checkout/CheckoutFlow";
import { LegalPage } from "@/components/LegalPage";

export const landing = {
  meta: (l: Locale) => pageMetadata(l, "/"),
  Page: ({ locale }: { locale: Locale }) => (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(landingJsonLd(locale)).replace(/</g, "\\u003c") }}
      />
      <LandingPage />
    </>
  ),
};

export const menu = {
  meta: (l: Locale) =>
    pageMetadata(l, "/menu/", { title: dictionaries[l].meta.menuTitle, description: dictionaries[l].meta.menuDescription }),
  Page: () => <MenuPage />,
};

export const checkout = {
  meta: (l: Locale) => pageMetadata(l, "/checkout/", { title: dictionaries[l].meta.checkoutTitle, noindex: true }),
  Page: () => <CheckoutFlow />,
};

export const privacy = {
  meta: (l: Locale) => pageMetadata(l, "/privacy/", { title: dictionaries[l].meta.privacyTitle }),
  Page: () => <LegalPage kind="privacy" />,
};

export const terms = {
  meta: (l: Locale) => pageMetadata(l, "/terms/", { title: dictionaries[l].meta.termsTitle }),
  Page: () => <LegalPage kind="terms" />,
};
