"use client";

import { ArrowRight, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { RevealSection } from "@/components/shared/reveal-section";
import { SectionHeading } from "@/components/shared/section-heading";
import { ABOUT_FAQ_KEYS } from "./faq-keys";

/** FAQ — dùng <details> để nội dung luôn có trong HTML (thân thiện SEO), đồng bộ với JSON-LD FAQPage. */
export function AboutFaq() {
  const t = useTranslations("public.about");

  return (
    <section className="container py-16 md:py-24">
      <RevealSection>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16">
          <div className="flex flex-col gap-6 lg:sticky lg:top-32 lg:self-start">
            <SectionHeading eyebrow={t("faqEyebrow")} title={t("faqTitle")} description={t("faqDesc")} />
            <Link
              href="/contact"
              className="group inline-flex w-fit items-center gap-2 border-b border-primary/40 pb-1 text-sm font-medium text-primary transition-colors hover:border-primary"
            >
              {t("contactAdvisory")}
              <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="flex flex-col divide-y divide-border border-y border-border">
            {ABOUT_FAQ_KEYS.map((key, i) => (
              <details key={key} className="group py-5" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-left [&::-webkit-details-marker]:hidden">
                  <h3 className="font-serif text-lg font-semibold tracking-tight text-foreground md:text-xl">
                    {t(`${key}Q`)}
                  </h3>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border text-foreground-muted transition-all duration-300 group-open:rotate-45 group-open:border-primary group-open:bg-primary group-open:text-primary-foreground">
                    <Plus size={16} />
                  </span>
                </summary>
                <p className="mt-3 max-w-[68ch] pr-12 text-[15px] leading-relaxed text-foreground-muted">
                  {t(`${key}A`)}
                </p>
              </details>
            ))}
          </div>
        </div>
      </RevealSection>
    </section>
  );
}
