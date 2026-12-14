"use client";

import { useEffect } from "react";

/** Đăng ký service worker (chỉ production — tránh cache gây khó debug khi dev). Render ra null. */
export function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" }).catch(() => {});
  }, []);

  return null;
}
