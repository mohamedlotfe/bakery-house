import Link from "next/link";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "inverse";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full select-none whitespace-nowrap " +
  "transition-[transform,background-color,color,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] " +
  "active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "disabled:opacity-50 disabled:pointer-events-none aria-disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary: "bg-brand-700 text-cream hover:bg-brand-800 focus-visible:outline-brand-700",
  secondary: "bg-white text-brand-800 border border-line hover:bg-brand-50 focus-visible:outline-brand-700",
  ghost: "text-brand-800 hover:bg-brand-50 focus-visible:outline-brand-700",
  inverse: "bg-cream text-brand-800 hover:bg-white focus-visible:outline-cream",
};

const sizes: Record<Size, string> = {
  sm: "button-sm min-h-10 px-3 py-2",
  md: "button-md min-h-12 px-3 py-2",
  lg: "button-lg min-h-14 px-6 py-2",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra?: string) {
  return cn(base, variants[variant], sizes[size], extra);
}

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size };
export function Button({ variant, size, className, type = "button", ...rest }: ButtonProps) {
  return <button type={type} className={buttonClass(variant, size, className)} {...rest} />;
}

type LinkProps = React.ComponentProps<typeof Link> & { variant?: Variant; size?: Size };
export function ButtonLink({ variant, size, className, ...rest }: LinkProps) {
  return <Link className={buttonClass(variant, size, className)} {...rest} />;
}
