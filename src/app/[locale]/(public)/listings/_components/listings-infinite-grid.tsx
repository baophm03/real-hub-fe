"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { getApiProperties } from "@/lib/api/endpoints/properties";
import type { GetPropertiesResponse, Property } from "@/lib/api/types/properties";
import { PropertyCard } from "@/components/shared/property-card";
import { extractFirstImageUrlFromMedia } from "@/components/shared/property-utils";

interface ListingsInfiniteGridProps {
  initialItems: Property[];
  initialImages: Record<string, string | null>;
  initialBedrooms: Record<string, string | null>;
  initialBathrooms: Record<string, string | null>;
  total: number;
  pageSize: number;
  apiParams: Record<string, string>;
}

export function ListingsInfiniteGrid({
  initialItems,
  initialImages,
  initialBedrooms,
  initialBathrooms,
  total,
  pageSize,
  apiParams,
}: ListingsInfiniteGridProps) {
  const [items, setItems] = useState<Property[]>(initialItems);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [hasMore, setHasMore] = useState(initialItems.length < total);
  const loadingRef = useRef(false);
  const offsetRef = useRef(initialItems.length);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const loadMore = useCallback(async () => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setError(false);
    try {
      const res = (await getApiProperties({
        ...apiParams,
        limit: String(pageSize),
        offset: String(offsetRef.current),
      } as any)) as unknown as GetPropertiesResponse;
      const next = res?.data ?? [];
      offsetRef.current += next.length;
      setItems((prev) => {
        const seen = new Set(prev.map((p) => p.id));
        return [...prev, ...next.filter((p) => !seen.has(p.id))];
      });
      setHasMore(next.length === pageSize && offsetRef.current < (res?.meta?.total ?? total));
    } catch {
      setError(true);
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  }, [apiParams, pageSize, total]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore || error) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, error, loadMore, items.length]);

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {items.map((property) => (
          <PropertyCard
            key={property.id}
            property={property}
            imageUrl={
              property.id in initialImages
                ? initialImages[property.id]
                : extractFirstImageUrlFromMedia(property.media)
            }
            bedrooms={initialBedrooms[property.id]}
            bathrooms={initialBathrooms[property.id]}
          />
        ))}
      </div>
      {hasMore && (
        <div ref={sentinelRef} className="flex justify-center py-6">
          {error ? (
            <button
              type="button"
              onClick={loadMore}
              className="text-sm font-medium text-primary hover:underline"
            >
              Thử lại
            </button>
          ) : (
            loading && <Loader2 className="size-6 animate-spin text-primary" aria-label="Loading" />
          )}
        </div>
      )}
    </>
  );
}
