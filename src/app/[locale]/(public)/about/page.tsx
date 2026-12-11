"use client";

import { useTranslations } from "next-intl";
import { RevealSection } from "@/components/shared/reveal-section";
import { PageBanner } from "@/components/shared/page-banner";
import { CtaCard } from "@/components/shared/cta/cta-card";
import { AboutIntro } from "./_components/about-intro";
import { AboutMission } from "./_components/about-mission";
import { AboutEcosystem } from "./_components/about-ecosystem";
import { AboutValues } from "./_components/about-values";
import { AboutProcess } from "./_components/about-process";
import { AboutJourney } from "./_components/about-journey";
import { AboutFaq } from "./_components/about-faq";

export default function AboutPage() {
  const t = useTranslations("public.about");
  const tp = useTranslations("public");

  return (
    <>
      <PageBanner
        title={t("bannerTitle")}
        description={t("bannerDesc")}
        backgroundImage="/background/home/home2.jpg"
        breadcrumbs={[{ label: tp("common.home"), href: "/" }, { label: tp("nav.about") }]}
      />

      <AboutIntro />
      <AboutMission />
      <AboutEcosystem />
      <AboutValues />
      <AboutProcess />
      <AboutJourney />
      <AboutFaq />

      <RevealSection>
        <CtaCard
          eyebrow={t("joinEyebrow")}
          title={t("joinTitle")}
          description={t("joinDesc")}
          primaryLabel={t("joinNow")}
          primaryHref="/register"
          secondaryLabel={t("contactAdvisory")}
          secondaryHref="/contact"
        />
      </RevealSection>
    </>
  );
}
