/**
 * OneSignal Web SDK v16 (tải từ CDN). Mọi lệnh đi qua `withOneSignal` — chỉ chạy sau khi `initOneSignal` xong,
 * bất kể component nào gọi trước (effect của component con chạy trước layout).
 */

export const ONESIGNAL_APP_ID = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID?.trim() ?? "";
export const ONESIGNAL_SAFARI_WEB_ID = process.env.NEXT_PUBLIC_ONESIGNAL_SAFARI_WEB_ID?.trim() || undefined;
export const ONESIGNAL_SDK_URL = "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js";
/** Worker riêng (scope riêng) để không đè service worker PWA `/sw.js` (scope `/`). */
export const ONESIGNAL_WORKER_PATH = "push/onesignal/OneSignalSDKWorker.js";
export const ONESIGNAL_WORKER_SCOPE = "/push/onesignal/";

export const isOneSignalConfigured = ONESIGNAL_APP_ID.length > 0;

type Listener<T = unknown> = (event: T) => void;

export interface OneSignalPushSubscription {
  readonly id: string | null | undefined;
  readonly optedIn: boolean | undefined;
  optIn(): Promise<void>;
  optOut(): Promise<void>;
  addEventListener(event: "change", listener: Listener): void;
  removeEventListener(event: "change", listener: Listener): void;
}

export interface OneSignalSDK {
  init(options: Record<string, unknown>): Promise<void>;
  login(externalId: string, jwtToken?: string): Promise<void>;
  logout(): Promise<void>;
  updateUserJwt(externalId: string, token: string): Promise<void>;
  Notifications: {
    readonly permission: boolean;
    readonly permissionNative?: NotificationPermission;
    isPushSupported(): boolean;
    requestPermission(): Promise<void>;
    addEventListener(event: "foregroundWillDisplay" | "click" | "permissionChange", listener: Listener): void;
    removeEventListener(event: "foregroundWillDisplay" | "click" | "permissionChange", listener: Listener): void;
  };
  Slidedown: {
    promptPush(options?: { force?: boolean }): Promise<void>;
  };
  User: {
    readonly externalId?: string | null;
    PushSubscription: OneSignalPushSubscription;
    addEventListener(event: "userJwtInvalidated", listener: Listener<{ externalId: string }>): void;
  };
}

declare global {
  interface Window {
    OneSignalDeferred?: Array<(oneSignal: OneSignalSDK) => void | Promise<void>>;
  }
}

/** Quyền thông báo gốc của trình duyệt (SDK có thể chưa trả `permissionNative` ở vài phiên bản). */
export function nativePermission(oneSignal: OneSignalSDK): NotificationPermission {
  return oneSignal.Notifications.permissionNative ?? (typeof Notification === "undefined" ? "default" : Notification.permission);
}

let resolveReady: (() => void) | null = null;
const ready = new Promise<void>((resolve) => {
  resolveReady = resolve;
});
let initStarted = false;

function enqueue(fn: (oneSignal: OneSignalSDK) => void | Promise<void>) {
  window.OneSignalDeferred = window.OneSignalDeferred || [];
  window.OneSignalDeferred.push(fn);
}

/** Khởi tạo SDK đúng 1 lần cho cả phiên trang. */
export function initOneSignal(options: Record<string, unknown>) {
  if (!isOneSignalConfigured || initStarted || typeof window === "undefined") return;
  initStarted = true;
  enqueue(async (oneSignal) => {
    try {
      await oneSignal.init({ appId: ONESIGNAL_APP_ID, safari_web_id: ONESIGNAL_SAFARI_WEB_ID, ...options });
      resolveReady?.();
    } catch (err) {
      console.warn("[OneSignal] init failed", err);
    }
  });
}

/** Chạy lệnh trên SDK sau khi init xong. Không bao giờ resolve nếu SDK bị chặn/không cấu hình. */
export function withOneSignal<T>(fn: (oneSignal: OneSignalSDK) => T | Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    if (!isOneSignalConfigured || typeof window === "undefined") return;
    void ready.then(() =>
      enqueue(async (oneSignal) => {
        try {
          resolve(await fn(oneSignal));
        } catch (err) {
          reject(err);
        }
      }),
    );
  });
}
