"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Loader2, Search, X } from "lucide-react";

export function ListingsSearchBar({ currentSearch }: { currentSearch: string }) {
  const t = useTranslations("public.listings");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(currentSearch);
  const [isPending, startTransition] = useTransition();

  useEffect(() => setValue(currentSearch), [currentSearch]);

  const submit = (next: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const keyword = next.trim();
    if (keyword) params.set("search", keyword);
    else params.delete("search");
    const qs = params.toString().replace(/%2C/g, ",");
    startTransition(() => router.push(qs ? `${pathname}?${qs}` : pathname));
  };

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        submit(value);
      }}
      className="-mt-1 flex items-center gap-2 rounded-2xl border border-border bg-surface p-1.5 shadow-sm transition-shadow focus-within:border-primary focus-within:shadow-md"
    >
      <Search className="ml-3 size-5 shrink-0 text-foreground-muted" aria-hidden />
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={t("searchPlaceholder")}
        aria-label={t("searchPlaceholder")}
        className="h-11 min-w-0 flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-foreground-muted [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            setValue("");
            if (currentSearch) submit("");
          }}
          aria-label={t("searchClear")}
          className="flex size-8 shrink-0 items-center justify-center rounded-full text-foreground-muted transition-colors hover:bg-surface-muted hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      )}
      <button
        type="submit"
        disabled={isPending}
        className="flex h-11 shrink-0 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-70"
      >
        {isPending ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4 sm:hidden" />}
        <span className="hidden sm:inline">{t("searchButton")}</span>
      </button>
    </form>
  );
}
