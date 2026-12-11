import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/shared/section-heading";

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
          <SectionHeading eyebrow={eyebrow} title={title} description={description} />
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
