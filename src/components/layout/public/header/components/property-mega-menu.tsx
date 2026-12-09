"use client";

import { ArrowRight, ChevronDown, ChevronRight, Grid2X2, KeyRound, Tag } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useId, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { HeaderSearch } from "./header-search";
import { propertyMenuContent } from "./property-menu-content";

const tabs = [
  {
    value: "all",
    label: "all",
    icon: Grid2X2,
    colors: "[--menu-accent:#245339] [--menu-tint:#e3eee3] [--menu-wash:#f4f8f2]",
  },
  {
    value: "SALE",
    label: "buy",
    icon: Tag,
    colors: "[--menu-accent:#765028] [--menu-tint:#f3e7d8] [--menu-wash:#fbf6ef]",
  },
  {
    value: "RENT",
    label: "rent",
    icon: KeyRound,
    colors: "[--menu-accent:#225760] [--menu-tint:#e0edef] [--menu-wash:#f0f7f7]",
  },
] as const;

export function PropertyMegaMenu({
  onNavigate,
}: {
  onNavigate: () => void;
}) {
  const t = useTranslations("public");
  const panelId = useId();
  const searchInput = useRef<HTMLInputElement>(null);
  const [transaction, setTransaction] = useState<keyof typeof propertyMenuContent>("all");
  const activeTab = tabs.find(({ value }) => value === transaction) ?? tabs[0];
  const content = propertyMenuContent[transaction];

  return (
    <div className={cn("grid text-[#163321] lg:grid-cols-[11.5rem_minmax(0,1fr)]", activeTab.colors)}>
      <div className="lg:border-r lg:border-[#e2e9de] lg:bg-[#f4f7f2]">
        <ul
          aria-label={t("listings.transactionType")}
          className="grid grid-cols-3 items-start gap-1 rounded-lg bg-[#f1f5ef] p-1 lg:sticky lg:top-0 lg:flex lg:flex-col lg:gap-2 lg:rounded-none lg:bg-[#f4f7f2] lg:p-4"
        >
          {tabs.map(({ value, label, icon: Icon }) => (
            <li
              key={value}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setTransaction(value);
              }}
              className={cn(
                "flex min-w-0 rounded-md transition-colors lg:w-full",
                value === transaction
                  ? "bg-(--menu-tint) font-semibold text-(--menu-accent)"
                  : "font-medium hover:bg-white",
              )}
            >
              <Link
                href={propertyMenuContent[value].href}
                onNavigate={onNavigate}
                onFocus={() => setTransaction(value)}
                aria-keyshortcuts="ArrowRight"
                onKeyDown={(event) => {
                  if (event.key === "ArrowRight") {
                    event.preventDefault();
                    setTransaction(value);
                    searchInput.current?.focus();
                  }
                }}
                className="flex min-h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded-md px-1 text-xs whitespace-nowrap focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--menu-accent) sm:text-sm lg:justify-start lg:px-3"
              >
                <Icon aria-hidden="true" className="hidden size-4 shrink-0 lg:block" />
                {t(`header.propertyMenu.${label}`)}
                <ChevronRight aria-hidden="true" className="ml-auto hidden size-4 shrink-0 opacity-60 lg:[@media(hover:hover)]:block" />
              </Link>
              <button
                type="button"
                aria-label={t("header.propertyMenu.preview", { section: t(`header.propertyMenu.${label}`) })}
                aria-controls={panelId}
                aria-pressed={value === transaction}
                onClick={() => setTransaction(value)}
                className="grid min-h-11 w-8 shrink-0 cursor-pointer place-items-center rounded-e-md border-s border-[#163321]/10 transition-colors hover:bg-[#163321]/8 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--menu-accent) sm:w-10 lg:[@media(hover:hover)]:hidden"
              >
                <ChevronDown aria-hidden="true" className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div id={panelId} className="min-w-0 bg-white px-0.5 pb-2 pt-3 lg:px-6 lg:pb-5 lg:pt-4">
        <HeaderSearch
          transactionType={content.href.query?.transactionType}
          inputRef={searchInput}
          onNavigate={onNavigate}
        />

        <div className="grid gap-x-5 sm:grid-cols-2 lg:grid-cols-3 xl:gap-x-7">
          {content.sections.map((section) => (
            <section key={section.label} className="min-w-0 border-b border-[#e5ebe3] px-0.5 py-3.5 sm:px-0 last:border-b-0 sm:nth-last-2:border-b-0 lg:nth-last-3:border-b-0">
              <h2 className="mb-1.5 text-sm font-semibold text-(--menu-accent) sm:text-[15px]">
                {"href" in section ? (
                  <Link
                    href={section.href}
                    onNavigate={onNavigate}
                    className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--menu-accent)"
                  >
                    {t(section.label)}
                  </Link>
                ) : t(section.label)}
              </h2>
              <ul className="space-y-0.5">
                {section.links.map(({ href, label, description, thumbnail }) => (
                  <li key={label}>
                    <Link
                      href={href}
                      onNavigate={onNavigate}
                      className="group/entry flex min-h-11 min-w-0 items-center gap-2 rounded-md px-1.5 py-1.5 transition-colors hover:bg-(--menu-wash) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--menu-accent)"
                    >
                      {thumbnail && (
                        <Image
                          src={`/background/property-menu/${thumbnail}.webp`}
                          alt=""
                          width={144}
                          height={96}
                          unoptimized
                          className="h-8 w-11 shrink-0 rounded-md bg-[#edf3eb] object-cover"
                        />
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm leading-snug font-medium">{t(label)}</span>
                        {description && (
                          <span className="mt-0.5 block text-xs leading-snug text-[#52655a]">
                            {t(description)}
                          </span>
                        )}
                      </span>
                      <ArrowRight aria-hidden="true" className="size-3.5 shrink-0 text-(--menu-accent) opacity-60 transition-opacity group-hover/entry:opacity-100 motion-reduce:transition-none" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
