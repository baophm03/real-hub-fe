"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Image as ImageIcon, Inbox, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { NotificationRowContent } from "@/components/notifications/notification-row";
import { resolveNotificationHref } from "@/components/notifications/notification-utils";
import { useNotificationFeed, useOpenNotification } from "@/components/notifications/use-notifications";
import { usePortalSlug } from "@/lib/hooks/use-portal";
import { cn } from "@/lib/utils";
import { formatPriceWithTransaction } from "@/utils";
import { ChartCard } from "../chart-card";
import type { DashboardAppointment, DashboardPropertyCard } from "./types";

export function DashboardHeader({
  eyebrow = "Tổng quan",
  title,
  description,
  monthLabel,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  monthLabel?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 animate-fade-up md:flex-row md:items-end md:justify-between">
      <div className="flex flex-col gap-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
        <h1 className="font-serif text-3xl font-medium tracking-tight md:text-4xl">{title}</h1>
        <p className="max-w-[60ch] text-sm leading-relaxed text-foreground-muted md:max-w-none">{description}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {actions}
        {monthLabel && (
          <span className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-foreground-muted">
            <CalendarDays size={14} className="text-primary" />
            {monthLabel}
          </span>
        )}
      </div>
    </div>
  );
}

export function ViewAllLink({ href, label = "Xem tất cả" }: { href: string; label?: string }) {
  return (
    <Link
      href={href}
      className="group flex shrink-0 items-center gap-1.5 text-xs font-medium text-foreground-muted transition-colors hover:text-foreground"
    >
      {label}
      <span className="inline-flex size-5 items-center justify-center rounded-lg bg-surface-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
        <ArrowUpRight size={10} />
      </span>
    </Link>
  );
}

export function PanelEmpty({ icon, title, description, action }: { icon?: ReactNode; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
      <span className="flex size-10 items-center justify-center rounded-xl bg-surface-muted text-foreground-muted">
        {icon ?? <Inbox size={18} />}
      </span>
      <p className="text-sm font-medium">{title}</p>
      {description && <p className="max-w-[36ch] text-xs text-foreground-muted">{description}</p>}
      {action}
    </div>
  );
}

export function KpiSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-[164px] animate-pulse rounded-2xl border border-border bg-surface" />
      ))}
    </div>
  );
}

const timeFormat = new Intl.DateTimeFormat("vi-VN", { hour: "2-digit", minute: "2-digit" });
const dayFormat = new Intl.DateTimeFormat("vi-VN", { weekday: "short", day: "2-digit", month: "2-digit" });

export function formatAppointmentTime(iso: string) {
  const date = new Date(iso);
  const today = new Date();
  const tomorrow = new Date(today.getTime() + 86_400_000);
  const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  const day = sameDay(date, today) ? "Hôm nay" : sameDay(date, tomorrow) ? "Ngày mai" : dayFormat.format(date);
  return `${day}, ${timeFormat.format(date)}`;
}

export function AppointmentRow({ appointment, href, subtitle }: { appointment: DashboardAppointment; href: string; subtitle?: ReactNode }) {
  const date = new Date(appointment.scheduledAt);
  return (
    <Link
      href={href}
      className="group flex items-center gap-3 rounded-xl py-3 transition-colors first:pt-0 last:pb-0"
    >
      <span className="flex size-11 shrink-0 flex-col items-center justify-center rounded-xl border border-border bg-surface-muted/60 leading-none">
        <span className="text-[10px] font-medium uppercase text-foreground-muted">Th{date.getMonth() + 1}</span>
        <span className="text-base font-semibold tabular-nums">{date.getDate()}</span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-sm font-medium group-hover:underline">{appointment.title}</span>
        <span className="truncate text-xs text-foreground-muted">
          {formatAppointmentTime(appointment.scheduledAt)}
          {subtitle ? <> · {subtitle}</> : null}
        </span>
      </span>
      {appointment.status === "CONFIRMED" && <Badge variant="green">Đã xác nhận</Badge>}
    </Link>
  );
}

export function PropertyMiniCard({ property }: { property: DashboardPropertyCard }) {
  const location = [property.district?.name, property.province?.name].filter(Boolean).join(", ");
  return (
    <Link
      href={`/${property.propertyCode}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-16px_rgba(9,41,9,0.14)]"
    >
      <div className="aspect-[4/3] overflow-hidden bg-surface-muted">
        {property.coverUrl ? (
          <img
            src={property.coverUrl}
            alt={property.title}
            className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-foreground-muted">
            <ImageIcon size={24} />
          </div>
        )}
      </div>
      <div className="flex flex-col gap-1 p-3.5">
        <span className="line-clamp-2 text-sm font-medium leading-snug">{property.title}</span>
        <span className="text-sm font-semibold text-primary">
          {property.price ? formatPriceWithTransaction(property.price, property.transactionType) : "Liên hệ"}
          {property.area ? <span className="font-normal text-foreground-muted"> · {property.area} m²</span> : null}
        </span>
        {location && (
          <span className="flex items-center gap-1 truncate text-xs text-foreground-muted">
            <MapPin size={12} className="shrink-0" />
            {location}
          </span>
        )}
      </div>
    </Link>
  );
}

/** 5 thông báo gần nhất — bấm để đi tới đối tượng. */
export function RecentActivity({ className }: { className?: string }) {
  const portal = usePortalSlug();
  const { items, isLoading } = useNotificationFeed({ limit: 5 });
  const openNotification = useOpenNotification();

  return (
    <ChartCard
      title="Hoạt động gần đây"
      description="Cập nhật mới nhất liên quan tới bạn"
      action={<ViewAllLink href={`/${portal}/notifications`} />}
      className={className}
    >
      {isLoading ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-12 animate-pulse rounded-xl bg-surface-muted" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <PanelEmpty title="Chưa có hoạt động" description="Các cập nhật về giao dịch, lịch hẹn sẽ hiển thị tại đây." />
      ) : (
        <div className="-mx-2 flex flex-col">
          {items.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => openNotification(n)}
              className={cn("flex items-start gap-3 rounded-xl px-2 py-2.5 text-left transition-colors hover:bg-surface-muted")}
            >
              <NotificationRowContent compact notification={n} hasLink={resolveNotificationHref(portal, n) !== null} />
            </button>
          ))}
        </div>
      )}
    </ChartCard>
  );
}
