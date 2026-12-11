"use client";

import { Handshake, LineChart, Shield, Sparkles, Users, Zap } from "lucide-react";
import { useTranslations } from "next-intl";
import { RevealSection } from "@/components/shared/reveal-section";
import { SectionHeading } from "@/components/shared/section-heading";

const VALUES = [
  { key: "v1", icon: Users },
  { key: "v2", icon: Handshake },
  { key: "v3", icon: Shield },
  { key: "v4", icon: Zap },
  { key: "v5", icon: Sparkles },
  { key: "v6", icon: LineChart },
] as const;

/** Giá trị cốt lõi — full width, nền xanh đậm cùng tông với CTA. */
export function AboutValues() {
  const t = useTranslations("public.about");

  return (
    <section className="bg-[#0B2A0B] py-16 md:py-24">
      <div className="container">
        <RevealSection>
          <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading eyebrow={t("valuesEyebrow")} title={t("valuesTitle")} tone="dark" />
            <p className="max-w-[44ch] text-sm leading-relaxed text-white/70 md:text-right md:text-base">
              {t("valuesDesc")}
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {VALUES.map(({ key, icon: Icon }, i) => (
              <div
                key={key}
                className="group flex flex-col gap-3 rounded-2xl border border-white/8 bg-white/4 p-6 transition-colors duration-300 hover:bg-white/8"
              >
                <div className="flex size-11 items-center justify-center rounded-xl bg-[#ead8b7]/10 transition-transform duration-300 group-hover:scale-110">
                  <Icon size={20} className="text-[#ead8b7]" />
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#ead8b7]">
                  {String(i + 1).padStart(2, "0")} • {t(`${key}Tag`)}
                </span>
                <h3 className="font-serif text-lg font-semibold text-white">{t(`${key}Title`)}</h3>
                <p className="text-sm leading-relaxed text-white/70">{t(`${key}Desc`)}</p>
              </div>
            ))}
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
