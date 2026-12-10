"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import brandStyles from "./brand-mark.module.css";

interface BrandLogoProps {
  /** Dòng phụ dưới chữ RealHub — mặc định là tagline của trang public */
  subtitle?: string;
  /** Chỉ hiện biểu tượng (sidebar thu gọn) */
  compact?: boolean;
  className?: string;
  markClassName?: string;
  subtitleClassName?: string;
}

/** Logo RealHub chuẩn (biểu tượng + chữ serif) — dùng chung cho header public, footer và sidebar các portal. */
export function BrandLogo({ subtitle, compact, className, markClassName, subtitleClassName }: BrandLogoProps) {
  const t = useTranslations("public");

  return (
    <span className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <span aria-hidden="true" className={cn(brandStyles.mark, "h-9 text-primary", markClassName)} />
      {!compact && (
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="font-serif text-lg leading-none font-semibold tracking-tight text-foreground">RealHub</span>
          <span
            className={cn(
              "truncate text-[9px] leading-tight font-medium uppercase tracking-[0.2em] text-foreground-muted",
              subtitleClassName,
            )}
          >
            {subtitle ?? t("header.subtitle")}
          </span>
        </span>
      )}
    </span>
  );
}
