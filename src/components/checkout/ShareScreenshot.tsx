"use client";
import { useEffect, useState } from "react";
import { ShareNetwork } from "@phosphor-icons/react";
import { useI18n } from "@/i18n/provider";
import { useUI } from "@/store/ui";
import { Button } from "../ui/Button";

/** Uses the Web Share API (mainly phones) to send the image straight to WhatsApp. */
export function ShareScreenshot({ orderRef }: { orderRef?: string }) {
  const { t } = useI18n();
  const file = useUI((s) => s.screenshot);
  const [supported, setSupported] = useState(false);
  useEffect(() => {
    // Feature detection must run in the browser after mount
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupported(!!file && typeof navigator !== "undefined" && !!navigator.canShare?.({ files: [file] }));
  }, [file]);
  if (!file || !supported) return null;
  return (
    <div className="flex flex-col gap-1">
      <Button
        variant="secondary"
        className="w-full"
        onClick={async () => {
          try {
            await navigator.share({ files: [file], text: orderRef ? `${t.payment.orderRef}: ${orderRef}` : undefined });
          } catch {
            // user cancelled the share sheet
          }
        }}
      >
        <ShareNetwork size={20} aria-hidden />
        {t.payment.shareScreenshot}
      </Button>
      <p className="caption-5 text-muted">{t.payment.shareHint}</p>
    </div>
  );
}
