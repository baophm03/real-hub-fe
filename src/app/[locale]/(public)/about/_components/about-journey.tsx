"use client";

import { motion } from "framer-motion";
import { Globe, Landmark, Network, Rocket } from "lucide-react";
import { useTranslations } from "next-intl";
import { RevealSection } from "@/components/shared/reveal-section";
import { SectionHeading } from "@/components/shared/section-heading";

const MILESTONES = [
  { year: "2023", key: "t1", icon: Landmark },
  { year: "2024", key: "t2", icon: Rocket },
  { year: "2025", key: "t3", icon: Network },
  { year: "2026", key: "t4", icon: Globe },
] as const;

/** Hành trình phát triển — timeline 4 cột mốc. */
export function AboutJourney() {
  const t = useTranslations("public.about");

  return (
    <section className="bg-surface-muted py-16 md:py-24">
      <div className="container">
        <RevealSection>
          <SectionHeading
            eyebrow={t("journeyEyebrow")}
            title={t("journeyTitle")}
            description={t("journeyDesc")}
            align="center"
            className="mb-12"
          />
        </RevealSection>
        <div className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {MILESTONES.map(({ year, key, icon: Icon }, i) => (
            <motion.article
              key={year}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ y: -6 }}
              className="group relative flex flex-col items-center gap-3 rounded-2xl bg-[#0B2A0B] p-6 pt-8 text-center text-white shadow-[0_16px_40px_-16px_rgba(11,42,11,0.4)]"
            >
              <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-[#ead8b7] font-serif text-base font-bold text-[#0B2A0B]">
                {year}
              </div>
              <div className="flex size-9 items-center justify-center rounded-lg bg-white/10 transition-transform duration-300 group-hover:scale-110">
                <Icon size={16} className="text-[#ead8b7]" />
              </div>
              <h3 className="font-serif text-lg font-semibold">{t(`${key}Title`)}</h3>
              <p className="text-sm leading-relaxed text-white/70">{t(`${key}Desc`)}</p>
              <div className="mt-auto w-full pt-4">
                <div className="mb-3 h-px w-full bg-white/10" />
                <span className="inline-flex items-center gap-2 text-xs text-[#ead8b7]">
                  <span className="size-1.5 shrink-0 rounded-full bg-[#ead8b7]" />
                  {t(`${key}Highlight`)}
                </span>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
