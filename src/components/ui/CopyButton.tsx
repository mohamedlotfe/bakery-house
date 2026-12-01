"use client";
import { useState } from "react";
import { Check, Copy } from "@phosphor-icons/react";
import { useI18n } from "@/i18n/provider";
import { cn } from "@/lib/cn";

export function CopyButton({ value, label, className }: { value: string; label: string; className?: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Fallback for browsers without clipboard permission
      const ta = document.createElement("textarea");
      ta.value = value;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`${t.payment.copy}: ${label}`}
      className={cn(
        "inline-flex min-h-10 items-center gap-1 rounded-full border border-line bg-white px-3 py-2 button-sm text-brand-800",
        "transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-brand-50 active:scale-[0.98]",
        className,
      )}
    >
      {copied ? <Check size={16} weight="bold" aria-hidden /> : <Copy size={16} aria-hidden />}
      <span aria-live="polite">{copied ? t.payment.copied : t.payment.copy}</span>
    </button>
  );
}
