import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  tone?: "light" | "dark";
  as?: "h1" | "h2";
  className?: string;
}

/** Tiêu đề section chuẩn cho các trang public: eyebrow dạng pill + tiêu đề serif + mô tả. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "light",
  as: Heading = "h2",
  className,
}: SectionHeadingProps) {
  const dark = tone === "dark";
  return (
    <div className={cn("flex flex-col gap-3", align === "center" && "items-center text-center", className)}>
      <span
        className={cn(
          "w-fit rounded-full px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em]",
          dark ? "bg-white/10 text-[#ead8b7]" : "bg-primary/8 text-primary",
        )}
      >
        {eyebrow}
      </span>
      <Heading
        className={cn(
          "font-serif text-3xl font-semibold tracking-tighter text-balance md:text-4xl",
          dark ? "text-white" : "text-foreground",
        )}
      >
        {title}
      </Heading>
      {description && (
        <p
          className={cn(
            "max-w-[60ch] text-sm leading-relaxed md:text-base",
            dark ? "text-white/70" : "text-foreground-muted",
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
