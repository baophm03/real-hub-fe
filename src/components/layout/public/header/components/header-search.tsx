"use client";

import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import type { FormEvent, Ref } from "react";
import { useRouter } from "@/i18n/navigation";

export function HeaderSearch({
  transactionType,
  inputRef,
  onNavigate,
}: {
  transactionType?: "SALE" | "RENT";
  inputRef: Ref<HTMLInputElement>;
  onNavigate: () => void;
}) {
  const t = useTranslations("public");
  const router = useRouter();
  const placeholder = t(
    transactionType === "SALE"
      ? "header.propertyMenu.searchSale"
      : transactionType === "RENT"
        ? "header.propertyMenu.searchRent"
        : "header.propertyMenu.searchAll",
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const keyword = String(new FormData(event.currentTarget).get("search") ?? "").trim();

    router.push({
      pathname: "/listings",
      query: {
        ...(transactionType && { transactionType }),
        ...(keyword && { search: keyword }),
      },
    });
    onNavigate();
  }

  return (
    <form
      role="search"
      aria-label={placeholder}
      onSubmit={handleSubmit}
      className="mb-1 flex items-center gap-2 rounded-lg border border-(--menu-tint) bg-(--menu-wash) p-1.5 text-(--menu-accent) transition-colors focus-within:border-(--menu-accent) sm:gap-3"
    >
      <Search aria-hidden="true" className="ml-2 size-4 shrink-0 sm:ml-3 sm:size-5" />
      <input
        ref={inputRef}
        type="search"
        name="search"
        aria-label={placeholder}
        placeholder={placeholder}
        className="h-10 min-w-0 flex-1 bg-transparent text-base text-[#163321] outline-none placeholder:text-[#52655a] sm:text-sm"
      />
      <button
        type="submit"
        aria-label={t("listings.searchButton")}
        className="inline-flex h-10 min-w-10 shrink-0 cursor-pointer items-center justify-center rounded-md bg-(--menu-accent) px-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--menu-accent) sm:px-4"
      >
        <Search aria-hidden="true" className="size-4 sm:hidden" />
        <span className="hidden sm:inline">{t("listings.searchButton")}</span>
      </button>
    </form>
  );
}
