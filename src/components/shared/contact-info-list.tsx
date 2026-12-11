"use client";

import { Mail, MapPin, Phone } from "lucide-react";
import { useTranslations } from "next-intl";
import { useGetApiContactInfoPublic } from "@/lib/api/endpoints/contact-info";

interface ContactInfoItem {
  id: string;
  key: string;
  value: string;
  isActive: boolean;
  sortOrder: number;
}

interface ContactInfoResponse {
  success?: boolean;
  data?: ContactInfoItem[];
}

const KEY_ICONS: Record<string, { icon: typeof Phone }> = {
  phone: { icon: Phone },
  email: { icon: Mail },
  address: { icon: MapPin },
};

const KEY_LABELS: Record<string, string> = {
  phone: "phone",
  email: "email",
  address: "office",
};

/**
 * Fetches public contact info (phone, email, address) from the API
 * and renders it as a list. Falls back to nothing when unavailable.
 */
export function ContactInfoList({ variant = "full" }: { variant?: "full" | "compact" }) {
  const t = useTranslations("public.contact");
  const { data, isLoading } = useGetApiContactInfoPublic<ContactInfoResponse, unknown>({
    query: {
      staleTime: 1000 * 60 * 10,
      retry: 1,
    },
  });

  const items = (data?.data ?? []).filter((item) => item.isActive);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-12 animate-pulse rounded-xl bg-surface-muted/60" />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return null;
  }

  if (variant === "compact") {
    return (
      <>
        {items.map((item) => {
          const config = KEY_ICONS[item.key];
          const Icon = config?.icon ?? MapPin;
          const href =
            item.key === "phone"
              ? `tel:${item.value.replace(/\s/g, "")}`
              : item.key === "email"
                ? `mailto:${item.value}`
                : undefined;
          return (
            <div key={item.id} className="flex items-start gap-2 text-sm text-foreground-muted">
              <Icon size={14} className="shrink-0 text-primary mt-0.5" />
              {href ? (
                <a href={href} className="transition-colors hover:text-foreground">
                  {item.value}
                </a>
              ) : (
                <span className="leading-relaxed">{item.value}</span>
              )}
            </div>
          );
        })}
      </>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {items.map((item) => {
        const config = KEY_ICONS[item.key];
        const Icon = config?.icon ?? MapPin;
        const labelKey = KEY_LABELS[item.key];
        const href =
          item.key === "phone"
            ? `tel:${item.value.replace(/\s/g, "")}`
            : item.key === "email"
              ? `mailto:${item.value}`
              : undefined;
        const inner = (
          <>
            <div
              className={`flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-primary/8 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-[#ead8b7]`}
            >
              <Icon size={18} />
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-[11px] font-medium uppercase tracking-[0.15em] text-foreground-muted">
                {labelKey ? t(labelKey) : item.key}
              </span>
              <span className="text-sm font-medium leading-relaxed break-words">
                {item.value}
              </span>
            </div>
          </>
        );
        return href ? (
          <a
            key={item.id}
            href={href}
            className="group flex items-center gap-4 rounded-2xl border border-border bg-white p-4 transition-all duration-300 hover:-translate-y-[1px] hover:shadow-[0_8px_24px_-8px_rgba(9,41,9,0.12)]"
          >
            {inner}
          </a>
        ) : (
          <div
            key={item.id}
            className="group flex items-center gap-4 rounded-2xl border border-border bg-white p-4"
          >
            {inner}
          </div>
        );
      })}
    </div>
  );
}
