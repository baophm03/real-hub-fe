"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useUserStore } from "@/lib/stores/user-store";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getPortalEntry } from "@/config/portal-entry";
import { usePostApiLogout } from "@/lib/api/endpoints/auth";
import { cn } from "@/lib/utils";

export interface HeaderAuthDropdownProps {
  initials: string;
}

export function HeaderAuthDropdown({ initials }: HeaderAuthDropdownProps) {
  const t = useTranslations("public");
  const router = useRouter();
  const user = useUserStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const { mutate: logoutAsync } = usePostApiLogout();

  const handleLogout = async () => {
    await logoutAsync();
    await logout();
    await router.push("/");
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label={user?.fullName ?? t("signIn")} className="flex items-center gap-2 rounded-full p-0 hover:bg-transparent focus-visible:outline-2 focus-visible:outline-offset-4">
        <Avatar className="size-8 rounded-full overflow-hidden">
          {user?.avatarFile?.url && (
            <AvatarImage src={user.avatarFile?.url} alt={user?.fullName ?? "User"} />
          )}
          <AvatarFallback className="flex size-8 items-center justify-center rounded-full bg-[#edf3ec] text-xs font-medium text-[#163321]">
            {initials}
          </AvatarFallback>
        </Avatar>
        <span className="hidden max-w-28 flex-col items-start leading-tight xl:flex">
          <span className="w-full truncate text-left text-sm font-medium">
            {user?.fullName ?? "User"}
          </span>
          {user?.email && (
            <span className="w-full truncate text-left text-xs opacity-75">{user.email}</span>
          )}
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="z-30 mt-2 min-w-[220px] rounded-2xl border border-border bg-surface p-1.5 shadow-[0_12px_40px_-12px_rgba(26,22,20,0.12)]"
      >
        {(() => {
          const codes = user?.roles?.map((r) => r.code) ?? [];
          const entry = getPortalEntry(codes);
          if (!entry) return null;
          const Icon = entry.icon;
          return (
            <DropdownMenuItem
              onClick={() => router.push(`/${entry.slug}`)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-foreground-muted hover:bg-surface-muted cursor-pointer outline-none transition-colors"
            >
              <Icon size={16} />
              <span>{entry.label}</span>
            </DropdownMenuItem>
          );
        })()}
        <DropdownMenuItem
          onClick={handleLogout}
          className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-accent-red-text hover:bg-accent-red/10 cursor-pointer outline-none transition-colors"
        >
          <LogOut size={16} />
          <span>{t("header.logout")}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function HeaderGuestActions({ overHero }: { overHero: boolean }) {
  const t = useTranslations("public");
  return (
    <>
      <Link
        href="/login"
        className={cn(
          "hidden min-h-10 items-center whitespace-nowrap rounded-lg border px-3 text-sm font-medium transition-colors hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none lg:inline-flex xl:px-4",
          overHero ? "border-white/60" : "border-[#bac7bb]",
        )}
      >
        {t("signIn")}
      </Link>
      <Link
        href="/register"
        className={cn(
          "hidden min-h-10 items-center whitespace-nowrap rounded-lg px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none sm:inline-flex xl:px-4",
          overHero ? "bg-white text-[#163321] hover:bg-[#edf3ec] focus-visible:outline-white" : "bg-[#183b25] text-white hover:bg-[#245234] focus-visible:outline-[#183b25]",
        )}
      >
        {t("signUp")}
      </Link>
    </>
  );
}
