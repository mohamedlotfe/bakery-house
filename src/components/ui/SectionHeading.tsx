import { cn } from "@/lib/cn";

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  id,
  align = "start",
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  id?: string;
  align?: "start" | "center";
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-2 max-w-[680px]", align === "center" && "mx-auto items-center text-center", className)}>
      {eyebrow && <p className="caption-3 text-brand-700">{eyebrow}</p>}
      <h2 id={id} className="heading-4 md:heading-3 text-brand-900">
        {title}
      </h2>
      {subtitle && <p className="body-3 text-muted">{subtitle}</p>}
    </div>
  );
}
