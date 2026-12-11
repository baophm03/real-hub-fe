import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { JsonLd, organizationJsonLd } from "@/components/shared/seo/json-ld";
import { buildLocaleAlternates, generateSeoMetadata } from "@/lib/seo";
import { buildStaticContext } from "@/lib/seo-context";
import config from "@/config";
import { ABOUT_FAQ_KEYS } from "./_components/faq-keys";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

const PATH = "/about";
const OG_IMAGE = "/background/home/home2.jpg";

export async function generateMetadata({ params }: Omit<Props, "children">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "public.about" });
  const url = `${config.siteUrl}/${locale}${PATH}`;

  return generateSeoMetadata(
    "ABOUT",
    { ...buildStaticContext(), propertyImageUrl: OG_IMAGE },
    {
      title: t("metaTitle"),
      description: t("metaDesc"),
      keywords: t("metaKeywords").split(",").map((k) => k.trim()),
      alternates: buildLocaleAlternates(PATH, locale),
      openGraph: { url, type: "website", locale: locale === "vi" ? "vi_VN" : "en_US" },
      twitter: { card: "summary_large_image", title: t("metaTitle"), description: t("metaDesc") },
    },
    locale,
  );
}

export default async function AboutLayout({ children, params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "public.about" });
  const tp = await getTranslations({ locale, namespace: "public" });
  const home = `${config.siteUrl}/${locale}`;
  const url = `${home}${PATH}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        ...organizationJsonLd(locale),
        logo: `${config.siteUrl}/thumbnail-seo.webp`,
        slogan: t("bannerTitle"),
      },
      {
        "@type": "AboutPage",
        "@id": `${url}#webpage`,
        url,
        name: t("metaTitle"),
        description: t("metaDesc"),
        inLanguage: locale === "vi" ? "vi-VN" : "en-US",
        primaryImageOfPage: `${config.siteUrl}${OG_IMAGE}`,
        about: { "@id": "https://realhub.vn/#organization" },
        breadcrumb: { "@id": `${url}#breadcrumb` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: tp("common.home"), item: home },
          { "@type": "ListItem", position: 2, name: tp("nav.about"), item: url },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: ABOUT_FAQ_KEYS.map((key) => ({
          "@type": "Question",
          name: t(`${key}Q`),
          acceptedAnswer: { "@type": "Answer", text: t(`${key}A`) },
        })),
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      {children}
    </>
  );
}
