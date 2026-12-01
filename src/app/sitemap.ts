import type { MetadataRoute } from "next";
import { business } from "@/config/business";
import { localePath } from "@/i18n/config";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/menu/", "/privacy/", "/terms/"];
  return paths.map((p) => ({
    url: new URL(localePath("ar", p), business.siteUrl).toString(),
    changeFrequency: p === "/menu/" ? "weekly" : "monthly",
    priority: p === "/" ? 1 : p === "/menu/" ? 0.9 : 0.3,
    alternates: {
      languages: {
        ar: new URL(localePath("ar", p), business.siteUrl).toString(),
        en: new URL(localePath("en", p), business.siteUrl).toString(),
      },
    },
  }));
}
