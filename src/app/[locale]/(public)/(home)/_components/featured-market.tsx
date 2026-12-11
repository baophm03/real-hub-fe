import { getApiProperties, getApiPropertyMedia } from "@/lib/api/endpoints/properties";
import type { GetPropertiesResponse, Property } from "@/lib/api/types/properties";
import { getTranslations } from "next-intl/server";
import { HomeSection } from "./home-section";
import { FeaturedMarketTabs } from "./featured-market-tabs";
import { extractFirstImageUrlFromMedia } from "@/components/shared/property-utils";

type Transaction = "SALE" | "RENT";

async function fetchFeatured(transactionType: Transaction): Promise<Property[]> {
  try {
    const res = await getApiProperties({
      verificationStatus: "VERIFIED",
      publicationStatus: "PUBLIC",
      transactionType,
      limit: "24",
    } as any);
    return (res as unknown as GetPropertiesResponse)?.data ?? [];
  } catch {
    return [];
  }
}

async function fetchImages(properties: Property[]): Promise<Record<string, string | null>> {
  const settled = await Promise.allSettled(
    properties.map(async (p) => {
      const raw = (await getApiPropertyMedia(p.id)) as any;
      const items: any[] = Array.isArray(raw?.data) ? raw.data : Array.isArray(raw) ? raw : [];
      return [p.id, extractFirstImageUrlFromMedia(items)] as const;
    }),
  );
  return Object.fromEntries(
    settled.filter((r): r is PromiseFulfilledResult<readonly [string, string | null]> => r.status === "fulfilled").map((r) => r.value),
  );
}

export async function FeaturedMarket() {
  const t = await getTranslations("public.home");
  const tc = await getTranslations("public.common");
  const [sale, rent] = await Promise.all([fetchFeatured("SALE"), fetchFeatured("RENT")]);
  const images = await fetchImages([...sale, ...rent]);

  return (
    <HomeSection
      eyebrow={t("marketEyebrow")}
      title={t("marketTitle")}
      description={t("marketDesc")}
      viewAllHref="/listings"
      viewAllLabel={tc("viewAll")}
      emptyText={t("noProperties")}
      isEmpty={sale.length === 0 && rent.length === 0}
      className="bg-white"
    >
      <FeaturedMarketTabs sale={sale} rent={rent} images={images} />
    </HomeSection>
  );
}
