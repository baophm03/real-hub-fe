import { getApiNews } from "@/lib/api/endpoints/news";
import type { GetNewsResponse, News } from "@/lib/api/types/news";
import { getTranslations } from "next-intl/server";
import { HomeSection } from "./home-section";
import { NewsCard } from "@/components/shared/news-card";
import { NewsListItem } from "@/components/shared/news-list-item";
import { NewsCarousel } from "@/components/shared/news-carousel";

export async function FeaturedNews() {
  const t = await getTranslations("public.home");
  const tc = await getTranslations("public.common");
  let newsList: News[] = [];

  try {
    const res = await getApiNews({ limit: "12" } as any);
    newsList = ((res as unknown as GetNewsResponse)?.data) || [];
  } catch {
    // Keep empty
  }

  return (
    <HomeSection
      eyebrow={t("newsEyebrow")}
      title={t("newsTitle")}
      description={t("newsDesc")}
      viewAllHref="/news/all"
      viewAllLabel={tc("viewAll")}
      emptyText={t("noNews")}
      isEmpty={newsList.length === 0}
      className="bg-surface-muted/30"
    >
      <div className="flex flex-col gap-6">
        <NewsCarousel newsList={newsList.slice(0, 6)} />
        {/* Mobile: compact list cards (related-news style) */}
        <div className="flex flex-col sm:hidden">
          {newsList.slice(6, 12).map((news) => (
            <NewsListItem key={news.id} article={news} />
          ))}
        </div>
        {/* sm+: article card grid */}
        <div className="hidden gap-6 sm:grid sm:grid-cols-2 lg:grid-cols-3">
          {newsList.slice(6, 12).map((news) => (
            <NewsCard key={news.id} article={news} />
          ))}
        </div>
      </div>
    </HomeSection>
  );
}
