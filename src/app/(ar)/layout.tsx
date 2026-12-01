import type { Metadata, Viewport } from "next";
import "../globals.css";
import { Shell } from "@/components/layout/Shell";
import { layoutMetadata } from "@/lib/seo";
import { LOCALE_STORAGE_KEY } from "@/i18n/config";

export const metadata: Metadata = layoutMetadata("ar");
export const viewport: Viewport = { themeColor: "#fbf5f1", width: "device-width", initialScale: 1, viewportFit: "cover" };

// Arabic is the default. If the visitor previously chose English, send them to the English page.
const redirectScript = `try{if(localStorage.getItem(${JSON.stringify(LOCALE_STORAGE_KEY)})==="en"){location.replace("/en"+location.pathname+location.search+location.hash)}}catch(e){}`;

export default function ArabicLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <script dangerouslySetInnerHTML={{ __html: redirectScript }} />
      </head>
      <body>
        <Shell locale="ar">{children}</Shell>
      </body>
    </html>
  );
}
