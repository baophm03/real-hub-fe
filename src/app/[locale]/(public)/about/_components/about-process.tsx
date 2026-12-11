"use client";

import { motion } from "framer-motion";
import { CalendarCheck, FileCheck2, HandCoins, Waypoints } from "lucide-react";
import { useTranslations } from "next-intl";
import { RevealSection } from "@/components/shared/reveal-section";
import { SectionHeading } from "@/components/shared/section-heading";

const STEPS = [
  { key: "p1", icon: FileCheck2 },
  { key: "p2", icon: Waypoints },
  { key: "p3", icon: CalendarCheck },
  { key: "p4", icon: HandCoins },
] as const;

/** Quy trình vận hành 4 bước: đăng → lead → lịch hẹn → giao dịch. */
export function AboutProcess() {
  const t = useTranslations("public.about");

  return (
    <section className="container py-16 md:py-24">
      <RevealSection>
        <SectionHeading
          eyebrow={t("processEyebrow")}
          title={t("processTitle")}
          description={t("processDesc")}
          align="center"
          className="mb-14"
        />
      </RevealSection>
      <ol className="relative grid gap-10 md:grid-cols-4 md:gap-6">
        <div aria-hidden className="absolute left-[12.5%] right-[12.5%] top-7 hidden h-px bg-border md:block" />
        {STEPS.map(({ key, icon: Icon }, i) => (
          <motion.li
            key={key}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex flex-col items-center gap-4 text-center"
          >
            <div className="relative flex size-14 items-center justify-center rounded-full border border-border bg-surface text-primary shadow-[0_8px_24px_-12px_rgba(9,41,9,0.25)]">
              <Icon size={22} />
              <span className="absolute -right-1 -top-1 flex size-6 items-center justify-center rounded-full bg-primary font-mono text-[10px] font-semibold text-[#ead8b7]">
                {i + 1}
              </span>
            </div>
            <h3 className="font-serif text-lg font-semibold tracking-tight">{t(`${key}Title`)}</h3>
            <p className="max-w-[32ch] text-sm leading-relaxed text-foreground-muted">{t(`${key}Desc`)}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}
