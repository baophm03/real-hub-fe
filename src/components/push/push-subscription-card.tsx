"use client";

import { BellRing, BellOff, Smartphone } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { usePushSubscription, type PushStatus } from "./use-push-subscription";

const messageKey: Record<Exclude<PushStatus, "disabled">, string> = {
  loading: "loading",
  unavailable: "unavailable",
  unsupported: "unsupported",
  "ios-install": "iosInstall",
  denied: "denied",
  subscribed: "subscribed",
  unsubscribed: "unsubscribed",
};

/** Bật/tắt thông báo đẩy (OneSignal) trên thiết bị hiện tại. Ẩn khi chưa cấu hình OneSignal. */
export function PushSubscriptionCard({ className }: { className?: string }) {
  const t = useTranslations("notifications.push");
  const { status, isPending, setEnabled } = usePushSubscription();
  if (status === "disabled") return null;

  const toggleable = status === "subscribed" || status === "unsubscribed";
  const Icon = status === "subscribed" ? BellRing : status === "ios-install" ? Smartphone : BellOff;

  const onChange = (checked: boolean) =>
    setEnabled(checked).catch(() => toast.error(t("enableError")));

  return (
    <div className={cn("flex items-start gap-3 rounded-2xl border border-border bg-surface p-5", className)}>
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-lg",
          status === "subscribed" ? "bg-accent-green text-accent-green-text" : "bg-surface-muted text-foreground-muted",
        )}
      >
        <Icon size={17} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium">{t("title")}</p>
          {toggleable && (
            <Switch
              checked={status === "subscribed"}
              disabled={isPending}
              onCheckedChange={onChange}
              aria-label={t("toggleLabel")}
            />
          )}
        </div>
        <p className="text-xs leading-relaxed text-foreground-muted">{t(messageKey[status])}</p>
      </div>
    </div>
  );
}
