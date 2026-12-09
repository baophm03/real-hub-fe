import { getApiProperties, getApiPropertyMedia } from "@/lib/api/endpoints/properties";
import type { GetPropertiesResponse, Property } from "@/lib/api/types/properties";
import { getTranslations } from "next-intl/server";
import { HomeSection } from "./home-section";
import { FeaturedPropertiesCarousel } from "@/components/shared/featured-properties-carousel";
import { extractFirstImageUrlFromMedia } from "@/components/shared/property-utils";

interface FeaturedPropertiesSectionProps {
  transactionType: "SALE" | "RENT";
  eyebrow: string;
  title: string;
  description: string;
  sectionClassName?: string;
}

export async function FeaturedPropertiesSection({
  transactionType,
  eyebrow,
  title,
  description,
  sectionClassName = "bg-white",
}: FeaturedPropertiesSectionProps) {
  const t = await getTranslations("public.home");
  const tc = await getTranslations("public.common");
  let properties: Property[] = [];
  let propertyImageMap = new Map<string, string | null>();

  try {
    const propertiesRes = await getApiProperties({
      verificationStatus: "VERIFIED",
      publicationStatus: "PUBLIC",
      transactionType,
      limit: "20",
    } as any);
    properties = (propertiesRes as unknown as GetPropertiesResponse)?.data ?? [];

    const mediaSettled = await Promise.allSettled(
      properties.map(async (p) => {
        const mediaRes = await getApiPropertyMedia(p.id);
        const raw = mediaRes as any;
        const items: any[] = Array.isArray(raw?.data) ? raw.data : Array.isArray(raw) ? raw : [];
        return { id: p.id, url: extractFirstImageUrlFromMedia(items) };
      }),
    );
    propertyImageMap = new Map(
      mediaSettled
        .filter((r): r is PromiseFulfilledResult<{ id: string; url: string | null }> => r.status === "fulfilled")
        .map((r) => [r.value.id, r.value.url]),
    );
  } catch {
    // Keep defaults (empty) — section renders empty state
  }

  return (
    <HomeSection
      eyebrow={eyebrow}
      title={title}
      description={description}
      viewAllHref="/listings"
      viewAllLabel={tc("viewAll")}
      emptyText={t("noProperties")}
      isEmpty={properties.length === 0}
      className={sectionClassName}
    >
      <FeaturedPropertiesCarousel properties={properties} imageMap={propertyImageMap} />
    </HomeSection>
  );
}
