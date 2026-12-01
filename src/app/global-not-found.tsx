import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { ar } from "@/i18n/ar";
import { en } from "@/i18n/en";

export const metadata: Metadata = {
  title: `${ar.notFound.title} | Bakery House`,
  description: en.notFound.body,
  robots: { index: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-6 px-4 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo-sm.png" alt="Bakery House" width={248} height={206} className="h-28 w-auto" />
          <p className="heading-2 text-brand-700 ltr">404</p>
          <div className="flex flex-col gap-2">
            <h1 className="heading-5 text-brand-900">{ar.notFound.title}</h1>
            <p className="body-3 text-muted">{ar.notFound.body}</p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href="/menu/" className="inline-flex min-h-12 items-center justify-center rounded-full bg-brand-700 px-6 py-2 button-md text-cream hover:bg-brand-800">
              {ar.notFound.menu}
            </Link>
            <Link href="/" className="inline-flex min-h-12 items-center justify-center rounded-full border border-line bg-white px-6 py-2 button-md text-brand-800 hover:bg-brand-50">
              {ar.notFound.home}
            </Link>
          </div>
          <div lang="en" dir="ltr" className="flex flex-col gap-1 border-t border-line pt-6">
            <p className="title-4 text-brand-900">{en.notFound.title}</p>
            <p className="caption-2 text-muted">
              <Link className="underline" href="/en/">{en.notFound.home}</Link> · <Link className="underline" href="/en/menu/">{en.notFound.menu}</Link>
            </p>
          </div>
        </main>
      </body>
    </html>
  );
}
