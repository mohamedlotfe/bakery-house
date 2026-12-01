"use client";
import { useI18n } from "@/i18n/provider";

export function LegalPage({ kind }: { kind: "privacy" | "terms" }) {
  const { t } = useI18n();
  const title = kind === "privacy" ? t.meta.privacyTitle : t.meta.termsTitle;
  return (
    <article className="mx-auto max-w-2xl px-4 pb-16 pt-28 md:px-6 md:pt-36">
      <h1 className="heading-4 md:heading-3 text-brand-900">{title}</h1>
      <p className="mt-2 caption-5 text-muted">{t.legal.updated}</p>
      <div className="mt-8 flex flex-col gap-6">
        {t.legal[kind].map((s) => (
          <section key={s.h} className="flex flex-col gap-2">
            <h2 className="title-1 text-brand-900">{s.h}</h2>
            <p className="body-3 text-muted">{s.p}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
