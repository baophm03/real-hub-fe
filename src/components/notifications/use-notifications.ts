"use client";

import { useCallback, useMemo } from "react";
import { useRouter } from "@/i18n/navigation";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import {
  getApiNotifications,
  getGetApiNotificationsInfiniteQueryKey,
  getGetApiNotificationsQueryKey,
  getGetApiUnreadNotificationCountQueryKey,
  useGetApiUnreadNotificationCount,
  usePatchApiMarkNotificationRead,
  usePostApiMarkAllNotificationsRead,
} from "@/lib/api/endpoints/notifications";
import type { GetApiNotificationsCategory } from "@/lib/api/models";
import { usePortalSlug } from "@/lib/hooks/use-portal";
import {
  NOTIFICATION_PAGE_SIZE,
  categoryOfEntity,
  extractNotificationPage,
  extractUnreadByCategory,
  extractUnreadCount,
  resolveNotificationHref,
  type NotificationItem,
} from "./notification-utils";

const UNREAD_REFRESH_MS = 60_000;

function useUnreadQuery() {
  return useGetApiUnreadNotificationCount({
    query: { refetchInterval: UNREAD_REFRESH_MS, refetchIntervalInBackground: false },
  });
}

export function useUnreadNotificationCount() {
  return extractUnreadCount(useUnreadQuery().data);
}

/** Số chưa đọc theo nhóm (PROPERTY, DEAL, …) — dùng chung cache với badge. */
export function useUnreadByCategory() {
  return extractUnreadByCategory(useUnreadQuery().data);
}

/** Làm mới mọi dữ liệu thông báo (dropdown, trang danh sách, badge). */
export function useRefreshNotifications() {
  const queryClient = useQueryClient();
  return useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: getGetApiNotificationsQueryKey() });
    void queryClient.invalidateQueries({ queryKey: getGetApiNotificationsInfiniteQueryKey() });
    void queryClient.invalidateQueries({ queryKey: getGetApiUnreadNotificationCountQueryKey() });
  }, [queryClient]);
}

/**
 * Mở 1 thông báo: đánh dấu đã đọc (cập nhật badge ngay) rồi chuyển tới đối tượng liên quan.
 * Trả về false nếu portal không có trang đích.
 */
export function useOpenNotification(options: { fallbackToList?: boolean; portal?: string; replace?: boolean } = {}) {
  const router = useRouter();
  const currentPortal = usePortalSlug();
  // Ngoài portal (vd: header trang công khai) phải truyền portal theo role vì URL không chứa portal.
  const portal = options.portal ?? currentPortal;
  const queryClient = useQueryClient();
  const refresh = useRefreshNotifications();
  const { mutate: markAsRead } = usePatchApiMarkNotificationRead({ mutation: { onSettled: refresh } });
  const { fallbackToList, replace } = options;

  return useCallback(
    (notification: NotificationItem) => {
      if (!notification.isRead) {
        queryClient.setQueryData(getGetApiUnreadNotificationCountQueryKey(), (old: unknown) => {
          const byCategory = extractUnreadByCategory(old);
          const category = categoryOfEntity(notification.entityType)?.value;
          if (category && byCategory[category]) byCategory[category] -= 1;
          return { data: { count: Math.max(extractUnreadCount(old) - 1, 0), byCategory } };
        });
        markAsRead({ id: notification.id });
      }
      const href = resolveNotificationHref(portal, notification) ?? (fallbackToList ? `/${portal}/notifications` : null);
      if (href) {
        if (replace) router.replace(href);
        else router.push(href);
      }
      return href !== null;
    },
    [fallbackToList, markAsRead, portal, queryClient, replace, router],
  );
}

export function useMarkAllNotificationsRead() {
  const refresh = useRefreshNotifications();
  const { mutate, isPending } = usePostApiMarkAllNotificationsRead({ mutation: { onSuccess: refresh } });
  return { markAllAsRead: () => mutate(), isPending };
}

export function useNotificationFeed(filters: {
  unreadOnly?: boolean;
  category?: GetApiNotificationsCategory;
  limit?: number;
  enabled?: boolean;
}) {
  const { unreadOnly, category, limit = NOTIFICATION_PAGE_SIZE, enabled = true } = filters;
  const params = useMemo(
    () => ({
      ...(unreadOnly ? { unreadOnly: "true" } : {}),
      ...(category ? { category } : {}),
      limit: String(limit),
    }),
    [unreadOnly, category, limit],
  );

  const query = useInfiniteQuery({
    queryKey: getGetApiNotificationsInfiniteQueryKey(params),
    queryFn: async ({ pageParam, signal }) =>
      extractNotificationPage(await getApiNotifications({ ...params, offset: String(pageParam) }, signal)),
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) => {
      const loaded = pages.reduce((sum, page) => sum + page.items.length, 0);
      return loaded < lastPage.total && lastPage.items.length > 0 ? loaded : undefined;
    },
    enabled,
  });

  const items = useMemo(() => query.data?.pages.flatMap((page) => page.items) ?? [], [query.data]);
  return { ...query, items };
}
