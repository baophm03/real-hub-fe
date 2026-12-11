"use client";

import { Compass, Target } from "lucide-react";
import { useTranslations } from "next-intl";
import { RevealSection } from "@/components/shared/reveal-section";
import { SectionHeading } from "@/components/shared/section-heading";

/** Sứ mệnh & tầm nhìn — 2 thẻ song song trên nền xám nhạt. */
export function AboutMission() {
  const t = useTranslations("public.about");
  const items = [
    { icon: Target, title: t("mission"), desc: t("missionDesc") },
    { icon: Compass, title: t("vision"), desc: t("visionDesc") },
  ];

  return (
    <section className="bg-surface-muted py-16 md:py-24">
      <div className="container">
        <RevealSection>
          <SectionHeading eyebrow={t("missionEyebrow")} title={t("missionTitle")} align="center" className="mb-12" />
          <div className="grid gap-6 md:grid-cols-2">
            {items.map((item) => (
              <article
                key={item.title}
                className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-8 transition-shadow duration-300 hover:shadow-[0_24px_60px_-28px_rgba(9,41,9,0.25)] md:p-10"
              >
                <div className="flex size-12 items-center justify-center rounded-xl bg-primary text-[#ead8b7]">
                  <item.icon size={22} />
                </div>
                <h3 className="font-serif text-2xl font-semibold tracking-tight">{item.title}</h3>
                <p className="text-[15px] leading-relaxed text-foreground-muted">{item.desc}</p>
              </article>
            ))}
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
