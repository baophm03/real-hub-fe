"use client";

import { useMemo, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperInstance } from "swiper";
import { Autoplay } from "swiper/modules";
import {
  ArrowRight,
  Building,
  Building2,
  Castle,
  ChevronLeft,
  ChevronRight,
  House,
  KeyRound,
  LandPlot,
  LayoutGrid,
  Store,
  Tag,
  Warehouse,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Property } from "@/lib/api/types/properties";
import { PropertyCard } from "@/components/shared/property-card";
import { cn } from "@/lib/utils";

import "swiper/css";

type Transaction = "SALE" | "RENT";

interface Props {
  sale: Property[];
  rent: Property[];
  images: Record<string, string | null>;
}

const TYPE_ICONS: Record<string, LucideIcon> = {
  APARTMENT: Building2,
  TOWNHOUSE: House,
  HOUSE: House,
  VILLA: Castle,
  LAND: LandPlot,
  OFFICE: Building,
  SHOPHOUSE: Store,
  SHOP: Store,
  WAREHOUSE: Warehouse,
};

const ALL = "__all__";

interface RowProps {
  tx: Transaction;
  items: Property[];
  images: Record<string, string | null>;
}

function MarketRow({ tx, items, images }: RowProps) {
  const t = useTranslations("public.home");
  const [category, setCategory] = useState(ALL);
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const categories = useMemo(() => {
    const map = new Map<string, { code: string; name: string; count: number }>();
    for (const p of items) {
      const type = p.propertyType;
      if (!type?.code) continue;
      const entry = map.get(type.code) ?? { code: type.code, name: type.name, count: 0 };
      entry.count += 1;
      map.set(type.code, entry);
    }
    return [...map.values()].sort((a, b) => b.count - a.count);
  }, [items]);

  const list = category === ALL ? items : items.filter((p) => p.propertyType?.code === category);
  const activeCategory = categories.find((c) => c.code === category);
  const RowIcon = tx === "SALE" ? Tag : KeyRound;
  const syncEdges = (s: SwiperInstance) => setEdges({ start: s.isBeginning, end: s.isEnd });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 flex-col gap-4 lg:flex-row lg:items-center">
          <div className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
              <RowIcon size={16} strokeWidth={1.8} />
            </span>
            <h3 className="font-serif text-xl font-semibold tracking-tight text-foreground">
              {t(tx === "SALE" ? "marketTabSale" : "marketTabRent")}
            </h3>
          </div>

          <span className="hidden h-6 w-px bg-border lg:block" />

          <div className="no-scrollbar -mx-1 flex min-w-0 gap-2 overflow-x-auto px-1">
            {[{ code: ALL, name: t("marketAll"), count: items.length }, ...categories].map((c) => {
              const Icon = c.code === ALL ? LayoutGrid : (TYPE_ICONS[c.code] ?? House);
              const selected = category === c.code;
              return (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setCategory(c.code)}
                  className={cn(
                    "inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-sm transition-colors",
                    selected
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-surface text-foreground-muted hover:border-foreground/40 hover:text-foreground",
                  )}
                >
                  <Icon size={15} strokeWidth={1.7} />
                  <span className="font-medium">{c.name}</span>
                  <span className={cn("font-mono text-[11px]", selected ? "text-background/60" : "text-foreground-muted/70")}>
                    {c.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-4 lg:justify-end">
          <Link
            href={{
              pathname: "/listings",
              query: { transactionType: tx, ...(activeCategory && { types: activeCategory.code }) },
            }}
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-foreground-muted transition-colors hover:text-foreground"
          >
            {t(tx === "SALE" ? "marketViewMoreSale" : "marketViewMoreRent", {
              category: (activeCategory?.name ?? t("marketAllProperties")).toLowerCase(),
            })}
            <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
          <div className="hidden items-center gap-2 lg:flex">
            {[
              { icon: ChevronLeft, label: "Previous", disabled: edges.start, onClick: () => swiper?.slidePrev() },
              { icon: ChevronRight, label: "Next", disabled: edges.end, onClick: () => swiper?.slideNext() },
            ].map(({ icon: Icon, label, disabled, onClick }) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                disabled={disabled}
                onClick={onClick}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-foreground transition-colors hover:border-foreground disabled:pointer-events-none disabled:opacity-35"
              >
                <Icon size={17} strokeWidth={1.7} />
              </button>
            ))}
          </div>
        </div>
      </div>

      <Swiper
        key={category}
        modules={[Autoplay]}
        onSwiper={(s) => {
          setSwiper(s);
          syncEdges(s);
        }}
        onSlideChange={syncEdges}
        onResize={syncEdges}
        slidesPerView={1.15}
        spaceBetween={16}
        autoplay={{ delay: tx === "SALE" ? 4000 : 4600, disableOnInteraction: true, pauseOnMouseEnter: true, stopOnLastSlide: true }}
        breakpoints={{
          640: { slidesPerView: 2.1, spaceBetween: 20 },
          1024: { slidesPerView: 3, spaceBetween: 20 },
          1280: { slidesPerView: 4, spaceBetween: 20 },
        }}
        className="w-full min-w-0"
      >
        {list.map((p) => (
          <SwiperSlide key={p.id} className="!h-auto">
            <PropertyCard property={p} imageUrl={images[p.id] ?? null} className="h-full" />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}

export function FeaturedMarketTabs({ sale, rent, images }: Props) {
  return (
    <div className="flex flex-col gap-8 md:gap-10">
      {sale.length > 0 && <MarketRow tx="SALE" items={sale} images={images} />}
      {sale.length > 0 && rent.length > 0 && <div className="h-px bg-border" />}
      {rent.length > 0 && <MarketRow tx="RENT" items={rent} images={images} />}
    </div>
  );
}
