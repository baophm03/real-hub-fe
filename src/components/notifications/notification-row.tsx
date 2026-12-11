import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  accentTileClass,
  categoryOfEntity,
  formatNotificationTime,
  notificationIcon,
  type NotificationItem,
} from "./notification-utils";

/** Nội dung 1 dòng thông báo — dùng chung cho dropdown topbar, trang Thông báo và dashboard. */
export function NotificationRowContent({
  notification,
  hasLink,
  compact,
}: {
  notification: NotificationItem;
  hasLink: boolean;
  compact?: boolean;
}) {
  const Icon = notificationIcon(notification.entityType);
  const category = categoryOfEntity(notification.entityType);
  const time = formatNotificationTime(notification.createdAt);

  return (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "relative flex shrink-0 items-center justify-center rounded-xl transition-colors",
          compact ? "size-8" : "size-11",
          notification.isRead || !category ? "bg-surface-muted text-foreground-muted" : accentTileClass[category.accent],
        )}
      >
        <Icon size={compact ? 15 : 18} />
        {!notification.isRead && (
          <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-accent-red-text ring-2 ring-surface" />
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-baseline justify-between gap-3">
          <span
            className={cn(
              "truncate text-sm text-foreground",
              notification.isRead ? "font-medium" : "font-semibold",
            )}
          >
            {notification.title}
          </span>
          {!compact && time && (
            <span className="shrink-0 font-mono text-[11px] tabular-nums text-foreground-muted">{time}</span>
          )}
        </span>
        {notification.body && (
          <span
            className={cn(
              "text-xs leading-relaxed text-foreground-muted",
              compact ? "line-clamp-2" : "line-clamp-2 md:text-[13px]",
            )}
          >
            {notification.body}
          </span>
        )}
        {compact ? (
          time && <span className="font-mono text-[10px] text-foreground-muted">{time}</span>
        ) : (
          <span className="mt-0.5 flex items-center gap-2 text-[11px] text-foreground-muted">
            {category && (
              <span className="rounded-full border border-border px-2 py-0.5 font-medium">{category.label}</span>
            )}
            {hasLink && (
              <span className="inline-flex items-center gap-0.5 font-medium text-foreground opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                Xem chi tiết
                <ArrowUpRight size={12} />
              </span>
            )}
          </span>
        )}
      </span>
    </>
  );
}
