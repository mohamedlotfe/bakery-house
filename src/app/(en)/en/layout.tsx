import type { Metadata, Viewport } from "next";
import "../../globals.css";
import { Shell } from "@/components/layout/Shell";
import { layoutMetadata } from "@/lib/seo";

export const metadata: Metadata = layoutMetadata("en");
export const viewport: Viewport = { themeColor: "#fbf5f1", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr">
      <body>
        <Shell locale="en">{children}</Shell>
      </body>
    </html>
  );
}
