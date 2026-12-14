"use client";

import { useCallback, useEffect, useState } from "react";
import { isOneSignalConfigured, nativePermission, withOneSignal, type OneSignalSDK } from "@/lib/onesignal";

export type PushStatus =
  | "disabled" // chưa cấu hình OneSignal
  | "loading"
  | "unavailable" // SDK không tải được (bị chặn / lỗi mạng)
  | "unsupported"
  | "ios-install" // iOS chỉ hỗ trợ push khi đã thêm vào Màn hình chính
  | "denied"
  | "subscribed"
  | "unsubscribed";

const SDK_TIMEOUT_MS = 10_000;

function isIosBrowserTab() {
  const ua = navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return ios && !standalone;
}

function readStatus(oneSignal: OneSignalSDK): PushStatus {
  if (!oneSignal.Notifications.isPushSupported()) return isIosBrowserTab() ? "ios-install" : "unsupported";
  if (nativePermission(oneSignal) === "denied") return "denied";
  return oneSignal.Notifications.permission && oneSignal.User.PushSubscription.optedIn ? "subscribed" : "unsubscribed";
}

/** Trạng thái + bật/tắt Web Push trên thiết bị hiện tại. */
export function usePushSubscription() {
  const [status, setStatus] = useState<PushStatus>(isOneSignalConfigured ? "loading" : "disabled");
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    if (!isOneSignalConfigured) return;
    let active = true;
    let cleanup: (() => void) | undefined;
    const timeout = setTimeout(() => active && setStatus((s) => (s === "loading" ? "unavailable" : s)), SDK_TIMEOUT_MS);

    void withOneSignal((oneSignal) => {
      if (!active) return;
      const update = () => active && setStatus(readStatus(oneSignal));
      update();
      oneSignal.User.PushSubscription.addEventListener("change", update);
      oneSignal.Notifications.addEventListener("permissionChange", update);
      cleanup = () => {
        oneSignal.User.PushSubscription.removeEventListener("change", update);
        oneSignal.Notifications.removeEventListener("permissionChange", update);
      };
    });

    return () => {
      active = false;
      clearTimeout(timeout);
      cleanup?.();
    };
  }, []);

  const setEnabled = useCallback(async (enabled: boolean) => {
    setIsPending(true);
    try {
      await withOneSignal(async (oneSignal) => {
        if (enabled) await oneSignal.User.PushSubscription.optIn();
        else await oneSignal.User.PushSubscription.optOut();
        setStatus(readStatus(oneSignal));
      });
    } finally {
      setIsPending(false);
    }
  }, []);

  return { status, isPending, setEnabled };
}
