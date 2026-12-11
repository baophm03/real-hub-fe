"use client";

import { cn } from "@/lib/utils";
import { useUnreadNotificationCount } from "./use-notifications";

/** Badge số thông báo chưa đọc cho mục "Thông báo" trên sidebar. */
export function NotificationNavBadge({ collapsed }: { collapsed: boolean }) {
  const count = useUnreadNotificationCount();
  if (count <= 0) return null;

  return (
    <span
      aria-label={`${count} thông báo chưa đọc`}
      className={cn(
        "flex items-center justify-center rounded-full bg-accent-red font-semibold tabular-nums text-accent-red-text",
        collapsed
          ? "absolute right-1 top-1 h-4 min-w-4 px-1 text-[9px] ring-2 ring-surface"
          : "ml-auto h-5 min-w-5 px-1.5 text-[10px]",
      )}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}
