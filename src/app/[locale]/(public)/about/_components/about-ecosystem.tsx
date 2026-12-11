"use client";

import { Building2, Check, Home, Search, UsersRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { RevealSection } from "@/components/shared/reveal-section";
import { SectionHeading } from "@/components/shared/section-heading";

const GROUPS = [
  { key: "e1", icon: Search },
  { key: "e2", icon: Home },
  { key: "e3", icon: UsersRound },
  { key: "e4", icon: Building2 },
] as const;

/** Hệ sinh thái — 4 nhóm người dùng và lợi ích chính của từng nhóm. */
export function AboutEcosystem() {
  const t = useTranslations("public.about");

  return (
    <section id="ecosystem" className="container scroll-mt-28 py-16 md:py-24">
      <RevealSection>
        <SectionHeading
          eyebrow={t("ecosystemEyebrow")}
          title={t("ecosystemTitle")}
          description={t("ecosystemDesc")}
          className="mb-12"
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {GROUPS.map(({ key, icon: Icon }) => (
            <article
              key={key}
              className="group flex flex-col gap-5 rounded-2xl border border-border bg-surface p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_24px_60px_-28px_rgba(9,41,9,0.25)]"
            >
              <div className="flex size-11 items-center justify-center rounded-xl bg-primary/8 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-[#ead8b7]">
                <Icon size={20} />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="font-serif text-xl font-semibold tracking-tight">{t(`${key}Title`)}</h3>
                <p className="text-xs font-medium uppercase tracking-[0.12em] text-foreground-muted">{t(`${key}Desc`)}</p>
              </div>
              <ul className="mt-auto flex flex-col gap-2.5 border-t border-border pt-5">
                {(["P1", "P2", "P3"] as const).map((p) => (
                  <li key={p} className="flex items-start gap-2 text-sm leading-relaxed text-foreground">
                    <Check size={16} className="mt-0.5 shrink-0 text-primary" />
                    {t(`${key}${p}`)}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </RevealSection>
    </section>
  );
}
