"use client";

import { useState, type FormEvent } from "react";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { useTranslations } from "next-intl";
import { ChevronDown, House, MapPin, Search, Wallet, X, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { propertyPriceRanges } from "@/constants/property-price-ranges";
import { useRouter } from "@/i18n/navigation";
import { useGetApiLocations } from "@/lib/api/endpoints/locations";
import { useGetApiPropertyTypes } from "@/lib/api/endpoints/properties";
import type { GetLocationsResponse } from "@/lib/api/types/locations";
import { cn } from "@/lib/utils";

type PropertyTypesResponse = {
  data: { code: string; name: string }[];
};

type FilterOption = { value: string; label: string };

function HeroFilter({
  icon: Icon,
  selected,
  onSelect,
  allLabel,
  options,
  status,
}: {
  icon: LucideIcon;
  selected: FilterOption | null;
  onSelect: (option: FilterOption | null) => void;
  allLabel: string;
  options: FilterOption[];
  status?: string;
}) {
  return (
    <Popover>
      <PopoverTrigger
        type="button"
        className="flex min-h-11 min-w-0 items-center gap-2 rounded-lg px-3 text-left text-sm font-medium text-inherit transition-colors hover:bg-[#f4f5f1] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#31513b]"
      >
        <Icon size={18} aria-hidden="true" className="shrink-0 text-[#31513b]" />
        <span className="flex-1 truncate">{selected?.label ?? allLabel}</span>
        <ChevronDown size={14} aria-hidden="true" className="shrink-0 opacity-70" />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={8}
        aria-label={allLabel}
        className="max-h-[min(20rem,var(--available-height))] w-64 max-w-[calc(100vw-2.5rem)] gap-1 overflow-y-auto rounded-lg p-1.5"
      >
        {[{ value: "", label: allLabel }, ...options].map((option) => {
          const active = (selected?.value ?? "") === option.value;
          return (
            <PopoverPrimitive.Close
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(option.value ? option : null)}
              className={cn(
                "rounded-md px-3 py-2 text-left transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-primary",
                active && "bg-surface-muted font-semibold text-primary",
              )}
            >
              {option.label}
            </PopoverPrimitive.Close>
          );
        })}
        {status && <p role="status" className="px-3 py-2 text-sm">{status}</p>}
      </PopoverContent>
    </Popover>
  );
}

export function HeroSearch() {
  const t = useTranslations("public.home");
  const router = useRouter();
  const [province, setProvince] = useState<FilterOption | null>(null);
  const [propertyType, setPropertyType] = useState<FilterOption | null>(null);
  const [price, setPrice] = useState<FilterOption | null>(null);

  const provincesQuery = useGetApiLocations({ type: "PROVINCE", limit: 100 });
  const propertyTypesQuery = useGetApiPropertyTypes();
  const provinces = (provincesQuery.data as GetLocationsResponse | undefined)?.data ?? [];
  const propertyTypes = (propertyTypesQuery.data as PropertyTypesResponse | undefined)?.data ?? [];

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query: Record<string, string> = {};
    if (province) query.provinceId = province.value;
    if (propertyType) query.types = propertyType.value;

    const priceRange = propertyPriceRanges.find((range) => range.value === price?.value);
    if (priceRange) {
      query.transactionType = priceRange.type;
      query.minPrice = String(priceRange.min);
      if (priceRange.max !== null) query.maxPrice = String(priceRange.max);
    }

    router.push({ pathname: "/listings", query });
  }

  const selections = [
    { key: "province", option: province, clear: () => setProvince(null) },
    { key: "type", option: propertyType, clear: () => setPropertyType(null) },
    { key: "price", option: price, clear: () => setPrice(null) },
  ];

  return (
    <form onSubmit={handleSearch} role="search" aria-label={t("search")} className="w-full max-w-[42rem]">
      <div className="grid gap-1 rounded-xl bg-white p-1.5 text-[#203327] shadow-lg shadow-black/15 sm:grid-cols-2 md:grid-cols-[repeat(3,minmax(0,1fr))_auto]">
        <HeroFilter
          icon={MapPin}
          selected={province}
          onSelect={setProvince}
          allLabel={t("allRegions")}
          options={provinces.map(({ id, name }) => ({ value: id, label: name }))}
          status={provincesQuery.isPending ? t("filtersLoading") : provincesQuery.isError ? t("filtersUnavailable") : undefined}
        />
        <HeroFilter
          icon={House}
          selected={propertyType}
          onSelect={setPropertyType}
          allLabel={t("allTypes")}
          options={propertyTypes.map(({ code, name }) => ({ value: code, label: name }))}
          status={propertyTypesQuery.isPending ? t("filtersLoading") : propertyTypesQuery.isError ? t("filtersUnavailable") : undefined}
        />
        <HeroFilter
          icon={Wallet}
          selected={price}
          onSelect={setPrice}
          allLabel={t("priceAll")}
          options={propertyPriceRanges.map(({ value }) => ({ value, label: t(value) }))}
        />
        <Button type="submit" className="h-11 gap-2 bg-[#183b25] px-4 text-white hover:bg-[#245234]">
          <Search className="size-4" aria-hidden="true" />
          {t("search")}
        </Button>
      </div>

      {selections.some(({ option }) => option) && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {selections.map(({ key, option, clear }) => option && (
            <button
              key={key}
              type="button"
              onClick={clear}
              aria-label={t("removeFilter", { filter: option.label })}
              className="inline-flex min-h-8 items-center gap-2 rounded-full bg-white/15 px-3 text-xs font-medium text-white transition-colors hover:bg-white/25"
            >
              {option.label}
              <X size={12} aria-hidden="true" />
            </button>
          ))}
          <button type="button" onClick={() => selections.forEach(({ clear }) => clear())} className="min-h-8 px-2 text-xs font-medium text-white underline underline-offset-4">
            {t("clearAll")}
          </button>
        </div>
      )}
    </form>
  );
}
