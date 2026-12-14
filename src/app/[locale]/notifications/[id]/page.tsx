"use client";

import { use, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { AuthGuard } from "@/components/shared/auth-guard";
import { Spinner } from "@/components/ui/spinner";
import { useGetApiNotification } from "@/lib/api/endpoints/notifications";
import { useUserStore } from "@/lib/stores/user-store";
import { getPortalEntry } from "@/config/portal-entry";
import { extractNotification } from "@/components/notifications/notification-utils";
import { useOpenNotification } from "@/components/notifications/use-notifications";

/** Đích khi bấm Web Push: đánh dấu đã đọc rồi chuyển tới đối tượng theo portal của user. */
export default function OpenNotificationPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { id } = use(params);
  return (
    <div className="flex min-h-dvh items-center justify-center p-6">
      <AuthGuard>
        <OpenNotification id={id} />
      </AuthGuard>
    </div>
  );
}

function OpenNotification({ id }: { id: string }) {
  const t = useTranslations("notifications.push");
  const router = useRouter();
  const user = useUserStore((s) => s.user);
  const portal = getPortalEntry(user?.roles?.map((r) => r.code))?.slug;
  const { data, isError } = useGetApiNotification(id, { query: { enabled: !!portal, retry: false } });
  const open = useOpenNotification({ portal, fallbackToList: true, replace: true });
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return;
    if (!portal) {
      done.current = true;
      router.replace("/");
      return;
    }
    const notification = data ? extractNotification(data) : null;
    if (notification) {
      done.current = true;
      open(notification);
    } else if (isError || data) {
      done.current = true;
      router.replace(`/${portal}/notifications`);
    }
  }, [data, isError, open, portal, router]);

  return (
    <div className="flex flex-col items-center gap-3 text-sm text-foreground-muted">
      <Spinner className="size-6" />
      {t("opening")}
    </div>
  );
}
