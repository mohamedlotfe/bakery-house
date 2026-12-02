"use client";
import { Minus, Plus, Trash } from "@phosphor-icons/react";
import { useI18n } from "@/i18n/provider";
import { MAX_QTY } from "@/lib/pricing";
import { cn } from "@/lib/cn";

type Props = {
  value: number;
  onChange: (n: number) => void;
  /** when true, decreasing from 1 shows a trash icon and calls onChange(0) */
  removable?: boolean;
  min?: number;
  /** upper limit, e.g. units left in stock today */
  max?: number;
  size?: "sm" | "md";
  label?: string;
  className?: string;
};

export function QuantityStepper({ value, onChange, removable, min = 1, max, size = "md", label, className }: Props) {
  const { t, num } = useI18n();
  const atMin = value <= min;
  const showTrash = removable && value <= 1;
  const btn = cn(
    "flex items-center justify-center rounded-full text-brand-800 transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
    "hover:bg-brand-100 active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none",
    size === "sm" ? "size-9" : "size-11",
  );
  return (
    <div
      role="group"
      aria-label={label ?? t.qty.label}
      className={cn("inline-flex items-center rounded-full bg-brand-50 border border-line p-0.5", className)}
    >
      <button
        type="button"
        className={btn}
        onClick={() => onChange(value - 1)}
        disabled={!removable && atMin}
        aria-label={showTrash ? t.qty.remove : t.qty.decrease}
      >
        {showTrash ? <Trash size={18} aria-hidden /> : <Minus size={18} weight="bold" aria-hidden />}
      </button>
      <output aria-live="polite" className={cn("text-center body-4 tabular-nums", size === "sm" ? "min-w-6" : "min-w-8")}>
        {num(value)}
      </output>
      <button
        type="button"
        className={btn}
        onClick={() => onChange(value + 1)}
        disabled={value >= Math.min(MAX_QTY, max ?? MAX_QTY)}
        aria-label={t.qty.increase}
      >
        <Plus size={18} weight="bold" aria-hidden />
      </button>
    </div>
  );
}
