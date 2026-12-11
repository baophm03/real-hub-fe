"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ArrowRight, Bell, CheckCheck, Inbox, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { NotificationRowContent } from "@/components/notifications/notification-row";
import { resolveNotificationHref } from "@/components/notifications/notification-utils";
import {
  useMarkAllNotificationsRead,
  useNotificationFeed,
  useOpenNotification,
  useUnreadNotificationCount,
} from "@/components/notifications/use-notifications";
import { usePortalSlug } from "@/lib/hooks/use-portal";
import { cn } from "@/lib/utils";

const MENU_LIMIT = 8;

interface NotificationMenuProps {
  /** Portal của user — bắt buộc khi dùng ngoài portal (header trang công khai). */
  portal?: string;
  /** "public": giao diện cho header trang công khai (màu theo currentColor, hỗ trợ nền hero). */
  variant?: "portal" | "public";
  overHero?: boolean;
}

export function NotificationMenu({ portal: portalProp, variant = "portal", overHero = false }: NotificationMenuProps) {
  const t = useTranslations("notifications");
  const [open, setOpen] = useState(false);
  const currentPortal = usePortalSlug();
  const portal = portalProp ?? currentPortal;
  const isPublic = variant === "public";
  const unreadCount = useUnreadNotificationCount();
  const { items: notifications, isLoading, isError, refetch } = useNotificationFeed({
    limit: MENU_LIMIT,
    enabled: open,
  });
  const openNotification = useOpenNotification({ fallbackToList: true, portal });
  const { markAllAsRead, isPending: isMarkingAllAsRead } = useMarkAllNotificationsRead();

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              "relative",
              isPublic && "size-10 rounded-lg text-current hover:bg-current/10 hover:text-current aria-expanded:bg-current/10 aria-expanded:text-current",
            )}
            aria-label={unreadCount > 0 ? t("triggerLabelUnread", { count: unreadCount }) : t("triggerLabel")}
          />
        }
      >
        <Bell size={isPublic ? 20 : 18} />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className={cn(
              "absolute flex min-w-4 h-4 px-1 items-center justify-center rounded-full text-[10px] font-semibold tabular-nums ring-2",
              isPublic ? "right-1 top-1 bg-[#c2410c] text-white" : "-right-0.5 -top-0.5 bg-accent-red text-accent-red-text",
              isPublic && overHero ? "ring-transparent" : isPublic ? "ring-white" : "ring-surface",
            )}
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className={cn(
          isPublic ? "z-50 text-foreground" : "z-20",
          "mt-2 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-border bg-surface p-0 shadow-[0_12px_40px_-12px_rgba(26,22,20,0.12)]",
        )}
      >
        <div className="flex items-center justify-between px-4 py-3">
          <div>
            <p className="text-sm font-semibold">{t("title")}</p>
            {unreadCount > 0 && (
              <p className="text-xs text-foreground-muted">
                {t("unread", { count: unreadCount })}
              </p>
            )}
          </div>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="xs"
              disabled={isMarkingAllAsRead}
              onClick={markAllAsRead}
              className="text-xs text-foreground-muted hover:text-foreground"
            >
              <CheckCheck size={14} />
              {t("markAllRead")}
            </Button>
          )}
        </div>
        <DropdownMenuSeparator className="m-0" />

        <div className="max-h-[min(28rem,calc(100dvh-10rem))] overflow-y-auto" aria-busy={isLoading}>
          {isLoading ? (
            <div className="space-y-3 p-4" aria-label={t("loading")}>
              {[0, 1, 2].map((item) => (
                <div key={item} className="flex animate-pulse gap-3">
                  <div className="size-8 rounded-xl bg-border/50" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-3/4 rounded bg-border/50" />
                    <div className="h-3 w-full rounded bg-border/30" />
                  </div>
                </div>
              ))}
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
              <p className="text-sm font-medium">{t("loadError")}</p>
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                <RefreshCw size={14} />
                {t("retry")}
              </Button>
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-4 py-10 text-center text-foreground-muted">
              <Inbox size={22} aria-hidden="true" />
              <p className="text-sm font-medium text-foreground">{t("empty")}</p>
              <p className="text-xs">{t("emptyHint")}</p>
            </div>
          ) : (
            notifications.map((notification) => (
              <DropdownMenuItem
                key={notification.id}
                onClick={() => openNotification(notification)}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-none px-4 py-3 text-left hover:bg-surface-muted focus:bg-surface-muted",
                  !notification.isRead && "bg-accent-blue/30",
                )}
              >
                <NotificationRowContent
                  compact
                  notification={notification}
                  hasLink={resolveNotificationHref(portal, notification) !== null}
                />
              </DropdownMenuItem>
            ))
          )}
        </div>

        <DropdownMenuSeparator className="m-0" />
        <Link
          href={`/${portal}/notifications`}
          onClick={() => setOpen(false)}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-medium text-foreground-muted transition-colors hover:bg-surface-muted hover:text-foreground"
        >
          {t("viewAll")}
          <ArrowRight size={13} />
        </Link>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
