"use client";

import { useEffect, useRef } from "react";
import Script from "next/script";
import { useTranslations } from "next-intl";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useUserStore } from "@/lib/stores/user-store";
import { useRefreshNotifications } from "@/components/notifications/use-notifications";
import {
  ONESIGNAL_SDK_URL,
  ONESIGNAL_WORKER_PATH,
  ONESIGNAL_WORKER_SCOPE,
  initOneSignal,
  isOneSignalConfigured,
  nativePermission,
  withOneSignal,
} from "@/lib/onesignal";
import { fetchPushIdentity } from "./push-identity";

const PROMPT_DELAY_MS = 5_000;
const PROMPTED_KEY = "realhub-push-prompted";

let listenersBound = false;

/**
 * Web Push qua OneSignal: tải SDK, gắn thiết bị với user đang đăng nhập (External ID = user.id),
 * gỡ khi đăng xuất, gợi ý bật thông báo (slidedown) và làm mới chuông khi có push lúc đang mở trang.
 * Mount 1 lần ở locale layout — chỉ hoạt động khi có NEXT_PUBLIC_ONESIGNAL_APP_ID.
 */
export function OneSignalProvider() {
  if (!isOneSignalConfigured) return null;
  return <OneSignalBridge />;
}

function OneSignalBridge() {
  const t = useTranslations("notifications.push");
  const hasHydrated = useAuthStore((s) => s._hasHydrated);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const userId = useUserStore((s) => s.user?.id);
  const refresh = useRefreshNotifications();
  const refreshRef = useRef(refresh);
  refreshRef.current = refresh;

  useEffect(() => {
    initOneSignal({
      serviceWorkerPath: ONESIGNAL_WORKER_PATH,
      serviceWorkerParam: { scope: ONESIGNAL_WORKER_SCOPE },
      allowLocalhostAsSecureOrigin: process.env.NODE_ENV !== "production",
      notifyButton: { enable: false },
      notificationClickHandlerMatch: "origin",
      notificationClickHandlerAction: "navigate",
      welcomeNotification: { title: t("welcomeTitle"), message: t("welcomeMessage") },
      promptOptions: {
        slidedown: {
          prompts: [
            {
              type: "push",
              autoPrompt: false,
              text: { actionMessage: t("promptMessage"), acceptButton: t("promptAccept"), cancelButton: t("promptCancel") },
            },
          ],
        },
      },
    });

    if (listenersBound) return;
    listenersBound = true;
    void withOneSignal((oneSignal) => {
      const onPush = () => refreshRef.current();
      oneSignal.Notifications.addEventListener("foregroundWillDisplay", onPush);
      oneSignal.Notifications.addEventListener("click", onPush);
      oneSignal.User.addEventListener("userJwtInvalidated", async ({ externalId }) => {
        const identity = await fetchPushIdentity().catch(() => null);
        if (identity?.token && identity.externalId === externalId) await oneSignal.updateUserJwt(externalId, identity.token);
      });
    });
  }, [t]);

  useEffect(() => {
    if (!hasHydrated) return;

    if (!isAuthenticated || !userId) {
      void withOneSignal((oneSignal) => (oneSignal.User.externalId ? oneSignal.logout() : undefined)).catch(() => {});
      return;
    }

    let cancelled = false;
    let promptTimer: ReturnType<typeof setTimeout> | undefined;
    void (async () => {
      const identity = await fetchPushIdentity().catch(() => null);
      if (cancelled) return;
      await withOneSignal(async (oneSignal) => {
        if (cancelled) return;
        await oneSignal.login(identity?.externalId ?? userId, identity?.token ?? undefined);

        const canPrompt =
          oneSignal.Notifications.isPushSupported() &&
          nativePermission(oneSignal) === "default" &&
          !sessionStorage.getItem(PROMPTED_KEY);
        if (canPrompt && !cancelled) {
          promptTimer = setTimeout(() => {
            sessionStorage.setItem(PROMPTED_KEY, "1");
            void oneSignal.Slidedown.promptPush();
          }, PROMPT_DELAY_MS);
        }
      }).catch((err) => console.warn("[OneSignal] login failed", err));
    })();

    return () => {
      cancelled = true;
      clearTimeout(promptTimer);
    };
  }, [hasHydrated, isAuthenticated, userId]);

  return <Script src={ONESIGNAL_SDK_URL} strategy="afterInteractive" />;
}
