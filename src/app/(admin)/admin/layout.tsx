import type { Metadata, Viewport } from "next";
import "../../globals.css";

export const metadata: Metadata = {
  title: "لوحة التحكم | Bakery House",
  robots: { index: false, follow: false },
  icons: { icon: "/favicon.ico" },
};
export const viewport: Viewport = { themeColor: "#fbf5f1", width: "device-width", initialScale: 1 };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
