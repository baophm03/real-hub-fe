import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

interface HomeSectionProps {
  eyebrow: string;
  title: string;
  description?: string;
  viewAllHref?: string;
  viewAllLabel?: string;
  emptyText?: string;
  isEmpty?: boolean;
  className?: string;
  children?: ReactNode;
}

export function HomeSection({
  eyebrow,
  title,
  description,
  viewAllHref,
  viewAllLabel,
  emptyText,
  isEmpty,
  className,
  children,
}: HomeSectionProps) {
  return (
    <section className={cn("py-12 md:py-16", className)}>
      <div className="container">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-3">
            <span className="w-fit rounded-full bg-primary/8 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-primary">
              {eyebrow}
            </span>
            <h2 className="font-serif text-3xl font-semibold tracking-tighter text-foreground md:text-4xl">
              {title}
            </h2>
            {description && (
              <p className="max-w-[52ch] text-sm leading-relaxed text-foreground-muted">{description}</p>
            )}
          </div>
          {viewAllHref && viewAllLabel && (
            <Link
              href={viewAllHref}
              className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-foreground-muted transition-colors hover:text-foreground"
            >
              {viewAllLabel}
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          )}
        </div>

        {isEmpty ? (
          <div className="flex items-center justify-center py-12 text-center">
            <p className="text-sm text-foreground-muted">{emptyText}</p>
          </div>
        ) : (
          children
        )}
      </div>
    </section>
  );
}
