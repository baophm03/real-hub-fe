"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BellOff, BellRing, CheckCheck, Inbox, Layers, RefreshCw, Settings2, ShieldCheck } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { NotificationRowContent } from "@/components/notifications/notification-row";
import { PushSubscriptionCard } from "@/components/push/push-subscription-card";
import {
  accentTileClass,
  groupByDay,
  notificationCategories,
  notificationIcon,
  portalCategories,
  resolveNotificationHref,
} from "@/components/notifications/notification-utils";
import {
  useMarkAllNotificationsRead,
  useNotificationFeed,
  useOpenNotification,
  useUnreadByCategory,
  useUnreadNotificationCount,
} from "@/components/notifications/use-notifications";
import type { GetApiNotificationsCategory } from "@/lib/api/models";
import { usePortalSlug } from "@/lib/hooks/use-portal";
import { cn } from "@/lib/utils";
import { ability } from "@/config/casl/ability";

const portalScope: Record<string, string> = {
  "customer-portal": "giao dịch và lịch hẹn của bạn",
  "owner-portal": "BĐS bạn sở hữu, lịch xem nhà và giao dịch trên BĐS đó",
  "sales-portal": "lead, lịch hẹn, giao dịch và BĐS bạn phụ trách",
  dashboard: "các hoạt động cần giám sát và xử lý trong tenant",
};

const cardClass = "rounded-2xl border border-border bg-surface shadow-[0_1px_2px_rgba(26,26,26,0.03)]";

export default function NotificationsPage() {
  const portal = usePortalSlug();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [category, setCategory] = useState<GetApiNotificationsCategory | undefined>();
  const unreadCount = useUnreadNotificationCount();
  const unreadByCategory = useUnreadByCategory();
  const { markAllAsRead, isPending: isMarkingAll } = useMarkAllNotificationsRead();
  const openNotification = useOpenNotification();
  const { items, data, isLoading, isError, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useNotificationFeed({ unreadOnly, category });
  const total = data?.pages[0]?.total ?? 0;

  const sentinelRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasNextPage) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isFetchingNextPage) void fetchNextPage();
      },
      { rootMargin: "240px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage, items.length]);

  const categories = notificationCategories.filter((c) =>
    (portalCategories[portal] ?? portalCategories.dashboard).includes(c.value),
  );
  const activeCategory = categories.find((c) => c.value === category);
  const groups = groupByDay(items);
  const canManageRules = portal === "dashboard" && ability.can("VIEW", "SETTING");

  const categoryOptions = [
    { value: undefined, label: "Tất cả nhóm", count: unreadCount, accent: undefined },
    ...categories.map((c) => ({ value: c.value, label: c.label, count: unreadByCategory[c.value] ?? 0, accent: c.accent })),
  ];

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col gap-4 animate-fade-up md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">Trung tâm thông báo</p>
          <h1 className="font-serif text-3xl font-medium tracking-tight md:text-4xl">Thông báo</h1>
          <p className="max-w-[62ch] text-sm leading-relaxed text-foreground-muted">
            Cập nhật về {portalScope[portal] ?? portalScope.dashboard}. Bấm vào một thông báo để mở ngay nội dung liên quan.
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" size="sm" disabled={isMarkingAll} onClick={markAllAsRead} className="w-fit lg:hidden">
            <CheckCheck size={14} />
            Đánh dấu đã đọc tất cả
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px]">
        {/* Feed */}
        <section className="flex min-w-0 flex-col gap-5 animate-fade-up-delay-1">
          <PushSubscriptionCard className="lg:hidden" />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-full border border-border bg-surface p-1">
              {[
                { value: false, label: "Tất cả" },
                { value: true, label: "Chưa đọc", count: unreadCount },
              ].map((tab) => (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => setUnreadOnly(tab.value)}
                  aria-pressed={unreadOnly === tab.value}
                  className={cn(
                    "inline-flex h-8 items-center gap-2 rounded-full px-4 text-xs font-medium transition-all duration-300",
                    unreadOnly === tab.value
                      ? "bg-foreground text-background shadow-sm"
                      : "text-foreground-muted hover:text-foreground",
                  )}
                >
                  {tab.label}
                  {!!tab.count && (
                    <span
                      className={cn(
                        "rounded-full px-1.5 text-[10px] font-semibold tabular-nums",
                        unreadOnly === tab.value ? "bg-background/20" : "bg-accent-red text-accent-red-text",
                      )}
                    >
                      {tab.count > 99 ? "99+" : tab.count}
                    </span>
                  )}
                </button>
              ))}
            </div>
            {!isLoading && total > 0 && (
              <p className="text-xs text-foreground-muted">
                {activeCategory ? `${activeCategory.label} · ` : ""}
                <span className="font-semibold tabular-nums text-foreground">{total}</span> thông báo
              </p>
            )}
          </div>

          {/* Bộ lọc nhóm dạng chip cho màn hình nhỏ */}
          {categories.length > 1 && (
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:hidden" role="group" aria-label="Lọc theo nhóm">
              {categoryOptions.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  onClick={() => setCategory(c.value)}
                  aria-pressed={category === c.value}
                  className={cn(
                    "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors",
                    category === c.value
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-surface text-foreground-muted hover:text-foreground",
                  )}
                >
                  {c.label}
                  {c.count > 0 && <span className="tabular-nums opacity-70">{c.count}</span>}
                </button>
              ))}
            </div>
          )}

          {isLoading ? (
            <div className={cn(cardClass, "divide-y divide-border")} aria-label="Đang tải thông báo">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex animate-pulse gap-4 px-6 py-5">
                  <div className="size-11 rounded-xl bg-surface-muted" />
                  <div className="flex-1 space-y-2.5">
                    <div className="h-3 w-2/5 rounded bg-surface-muted" />
                    <div className="h-3 w-4/5 rounded bg-surface-muted/70" />
                  </div>
                </div>
              ))}
            </div>
          ) : isError ? (
            <EmptyState
              icon={<BellOff size={22} />}
              title="Không thể tải thông báo"
              description="Đã có lỗi khi tải dữ liệu. Vui lòng thử lại."
              className={cardClass}
              action={
                <Button variant="outline" size="sm" onClick={() => refetch()}>
                  <RefreshCw size={14} />
                  Thử lại
                </Button>
              }
            />
          ) : items.length === 0 ? (
            <EmptyState
              icon={<Inbox size={22} />}
              title={unreadOnly ? "Bạn đã xem hết thông báo" : "Chưa có thông báo"}
              description={
                unreadOnly
                  ? "Không còn thông báo chưa đọc trong mục này."
                  : "Khi có cập nhật liên quan tới bạn, thông báo sẽ xuất hiện tại đây."
              }
              className={cn(cardClass, "border-dashed py-20")}
            />
          ) : (
            <div className="flex flex-col gap-6">
              {groups.map((group) => (
                <div key={group.label} className="flex flex-col gap-2.5">
                  <div className="flex items-center gap-3 px-1">
                    <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-foreground-muted">
                      {group.label}
                    </h2>
                    <span className="h-px flex-1 bg-border" />
                    <span className="font-mono text-[10px] tabular-nums text-foreground-muted">{group.items.length}</span>
                  </div>
                  <div className={cn(cardClass, "divide-y divide-border overflow-hidden")}>
                    {group.items.map((notification) => {
                      const hasLink = resolveNotificationHref(portal, notification) !== null;
                      return (
                        <button
                          key={notification.id}
                          type="button"
                          onClick={() => openNotification(notification)}
                          className={cn(
                            "group relative flex w-full items-start gap-4 px-5 py-4 text-left transition-colors duration-300 md:px-6 md:py-5",
                            "hover:bg-surface-muted/60 focus-visible:bg-surface-muted/60 focus-visible:outline-none",
                            !notification.isRead &&
                              "bg-accent-blue/15 before:absolute before:inset-y-3 before:left-0 before:w-[3px] before:rounded-r-full before:bg-primary",
                            !hasLink && notification.isRead && "cursor-default",
                          )}
                        >
                          <NotificationRowContent notification={notification} hasLink={hasLink} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
              <div ref={sentinelRef} className="flex justify-center py-2">
                {isFetchingNextPage ? (
                  <Spinner className="size-5 text-foreground-muted" />
                ) : (
                  !hasNextPage && items.length > 8 && (
                    <span className="text-xs text-foreground-muted">Bạn đã xem hết thông báo</span>
                  )
                )}
              </div>
            </div>
          )}
        </section>

        {/* Sidebar */}
        <aside className="hidden flex-col gap-4 lg:sticky lg:top-6 lg:flex animate-fade-up-delay-2">
          <div className={cn(cardClass, "relative overflow-hidden p-6")}>
            <div className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-accent-blue/40 blur-2xl" />
            <div className="relative flex flex-col gap-5">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-lg bg-accent-blue text-accent-blue-text">
                  <BellRing size={18} />
                </span>
                <span className="text-sm font-medium text-foreground-muted">Chưa đọc</span>
              </div>
              <div className="flex items-end gap-2">
                <span className="font-serif text-5xl font-medium leading-none tracking-tight tabular-nums">{unreadCount}</span>
                <span className="pb-1 text-xs text-foreground-muted">thông báo mới</span>
              </div>
              <Button
                variant={unreadCount > 0 ? "default" : "outline"}
                size="sm"
                disabled={isMarkingAll || unreadCount === 0}
                onClick={markAllAsRead}
                className="w-full"
              >
                <CheckCheck size={14} />
                {unreadCount > 0 ? "Đánh dấu đã đọc tất cả" : "Đã đọc hết"}
              </Button>
            </div>
          </div>

          <PushSubscriptionCard className="shadow-[0_1px_2px_rgba(26,26,26,0.03)]" />

          {categories.length > 1 && (
            <nav className={cn(cardClass, "flex flex-col gap-1 p-3")} aria-label="Lọc theo nhóm">
              <p className="px-3 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-foreground-muted">
                Nhóm thông báo
              </p>
              {categoryOptions.map((c) => {
                const Icon = c.value
                  ? notificationIcon(notificationCategories.find((x) => x.value === c.value)!.entityTypes[0])
                  : Layers;
                const active = category === c.value;
                return (
                  <button
                    key={c.label}
                    type="button"
                    onClick={() => setCategory(c.value)}
                    aria-pressed={active}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors duration-300",
                      active ? "bg-surface-muted font-medium text-foreground" : "text-foreground-muted hover:bg-surface-muted/60 hover:text-foreground",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-lg",
                        c.accent ? accentTileClass[c.accent] : "bg-foreground text-background",
                      )}
                    >
                      <Icon size={15} />
                    </span>
                    <span className="flex-1">{c.label}</span>
                    {c.count > 0 && (
                      <span className="rounded-full bg-accent-red px-2 py-0.5 text-[10px] font-semibold tabular-nums text-accent-red-text">
                        {c.count > 99 ? "99+" : c.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          )}

          <div className={cn(cardClass, "flex gap-3 bg-surface-muted/40 p-5")}>
            <ShieldCheck size={18} className="mt-0.5 shrink-0 text-primary" />
            <div className="flex flex-col gap-1.5">
              <p className="text-sm font-medium">Chỉ những gì liên quan tới bạn</p>
              <p className="text-xs leading-relaxed text-foreground-muted">
                Bạn chỉ nhận thông báo về {portalScope[portal] ?? portalScope.dashboard}. Thao tác do chính bạn thực hiện sẽ không tạo thông báo.
              </p>
              {canManageRules && (
                <Link
                  href={`/${portal}/settings/notifications`}
                  className="mt-1 inline-flex w-fit items-center gap-1.5 text-xs font-medium text-foreground hover:underline"
                >
                  <Settings2 size={13} />
                  Cấu hình quy tắc thông báo
                </Link>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
