"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { BellRing, ChevronDown, Maximize2, PlusSquare, Share, X, Zap, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import brandStyles from "@/components/shared/brand-mark.module.css";

const DISMISS_KEY = "realhub-pwa-install-dismissed";
const DISMISS_MS = 7 * 24 * 60 * 60 * 1000;
const SHOW_DELAY_MS = 4000;
const EXIT_MS = 300;

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type Mode = "native" | "ios";

function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

function detectIos() {
  const ua = navigator.userAgent;
  const iphone = /iPhone|iPod/.test(ua);
  const ios = iphone || /iPad/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
  return { safari: ios && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua), iphone };
}

const BENEFITS: { key: "fast" | "notify" | "fullscreen"; icon: LucideIcon }[] = [
  { key: "fast", icon: Zap },
  { key: "notify", icon: BellRing },
  { key: "fullscreen", icon: Maximize2 },
];

const bold = (chunks: ReactNode) => <strong className="font-semibold text-foreground">{chunks}</strong>;

/**
 * Gợi ý cài RealHub lên màn hình chính.
 * Mobile: bottom sheet bám mép dưới; desktop: thẻ nổi góc dưới-trái (tránh toast ở góc phải).
 * Chromium dùng `beforeinstallprompt`; iOS Safari hiển thị hướng dẫn 3 bước.
 */
export function InstallPrompt() {
  const t = useTranslations("pwa");
  const [mode, setMode] = useState<Mode | null>(null);
  const [visible, setVisible] = useState(false);
  const [iphone, setIphone] = useState(false);
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    if (isStandalone()) return;
    if (Date.now() - Number(localStorage.getItem(DISMISS_KEY) ?? 0) < DISMISS_MS) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    const show = (next: Mode) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        setMode(next);
        requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
      }, SHOW_DELAY_MS);
    };

    const ios = detectIos();
    setIphone(ios.iphone);
    if (ios.safari) show("ios");

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      show("native");
    };
    const onInstalled = () => {
      setVisible(false);
      setMode(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const close = useCallback((remember: boolean) => {
    if (remember) localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setVisible(false);
    setTimeout(() => setMode(null), EXIT_MS);
  }, []);

  useEffect(() => {
    if (!mode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, close]);

  if (!mode) return null;

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    setDeferred(null);
    close(outcome !== "accepted");
  };

  const iosSteps: { icon?: LucideIcon; text: ReactNode }[] = [
    { icon: Share, text: t.rich("iosSteps.share", { b: bold }) },
    { icon: PlusSquare, text: t.rich("iosSteps.add", { b: bold }) },
    { text: t.rich("iosSteps.confirm", { b: bold }) },
  ];

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="pwa-install-title"
      className={cn(
        "fixed inset-x-0 bottom-0 z-50 sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-[380px]",
        "transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-8 opacity-0",
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden border-border bg-surface text-foreground",
          "rounded-t-[1.5rem] border-t px-5 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-[0_-12px_40px_rgba(16,31,23,0.14)]",
          "sm:rounded-[1.25rem] sm:border sm:p-6 sm:shadow-[0_24px_60px_-12px_rgba(16,31,23,0.28)]",
        )}
      >
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 size-44 rounded-full bg-accent-green blur-2xl" />
        <span aria-hidden="true" className="relative mx-auto mb-4 block h-1 w-10 rounded-full bg-border-strong sm:hidden" />

        <button
          type="button"
          onClick={() => close(true)}
          aria-label={t("dismiss")}
          className="absolute right-3 top-4 z-10 flex size-8 items-center justify-center rounded-full text-foreground-muted transition-colors hover:bg-surface-muted hover:text-foreground sm:right-4"
        >
          <X size={16} />
        </button>

        <div className="relative flex items-center gap-4 pr-8">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-[1rem] border border-border bg-[#F1F2EC] shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]">
            <span aria-hidden="true" className={cn(brandStyles.mark, "h-8 text-primary")} />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">{t("eyebrow")}</p>
            <h2 id="pwa-install-title" className="mt-1 font-serif text-xl font-medium leading-tight tracking-tight">
              {mode === "ios" ? t("iosTitle") : t("title")}
            </h2>
          </div>
        </div>

        {mode === "native" ? (
          <>
            <p className="relative mt-4 text-sm leading-relaxed text-foreground-muted">{t("description")}</p>
            <ul className="relative mt-4 flex flex-col gap-2.5">
              {BENEFITS.map(({ key, icon: Icon }) => (
                <li key={key} className="flex items-center gap-3 text-sm">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-accent-green text-accent-green-text">
                    <Icon size={14} />
                  </span>
                  {t(`benefits.${key}`)}
                </li>
              ))}
            </ul>
            <div className="relative mt-5 flex flex-col-reverse gap-2 sm:flex-row">
              <Button variant="ghost" className="h-11 sm:h-10 sm:flex-1" onClick={() => close(true)}>
                {t("later")}
              </Button>
              <Button className="h-11 sm:h-10 sm:flex-[1.4]" onClick={install}>
                {t("install")}
              </Button>
            </div>
          </>
        ) : (
          <>
            <ol className="relative mt-5 flex flex-col gap-3">
              {iosSteps.map(({ icon: Icon, text }, i) => (
                <li key={i} className="flex items-center gap-3 text-sm leading-snug text-foreground-muted">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-border font-mono text-xs">
                    {i + 1}
                  </span>
                  <span className="flex-1">{text}</span>
                  {Icon && (
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-primary">
                      <Icon size={16} />
                    </span>
                  )}
                </li>
              ))}
            </ol>
            <Button variant="outline" className="relative mt-5 h-11 w-full sm:h-10" onClick={() => close(true)}>
              {t("gotIt")}
            </Button>
            {iphone && (
              <p className="relative mt-3 flex items-center justify-center gap-1.5 text-xs text-foreground-muted sm:hidden">
                {t("iosToolbarHint")}
                <ChevronDown size={14} className="motion-safe:animate-bounce" />
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
