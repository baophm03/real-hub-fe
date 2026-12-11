import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Hero } from "./_components/hero";
import { FeaturedMarket } from "./_components/featured-market";
import { SpotlightDevelopers } from "./_components/spotlight-developers";
import { FeaturedNews } from "./_components/featured-news";
import { CtaSection } from "./_components/cta-section";
import { RevealSection } from "@/components/shared/reveal-section";
import { buildLocaleAlternates, generateSeoMetadata } from "@/lib/seo";
import { buildStaticContext } from "@/lib/seo-context";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "public.home" });
  return generateSeoMetadata("HOME", buildStaticContext(), {
    title: t("metaTitle"),
    description: t("metaDesc"),
    alternates: buildLocaleAlternates("", locale),
  }, locale);
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      <Hero />
      <RevealSection>
        <SpotlightDevelopers />
      </RevealSection>
      <RevealSection>
        <FeaturedMarket />
      </RevealSection>
      <RevealSection>
        <FeaturedNews />
      </RevealSection>
      <RevealSection>
        <CtaSection />
      </RevealSection>
    </>
  );
}
