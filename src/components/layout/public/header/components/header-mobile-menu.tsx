"use client";

import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { ArrowUpRight, ChevronDown, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useUserStore } from "@/lib/stores/user-store";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getPortalEntry } from "@/config/portal-entry";
import type { NavLink } from "./header-desktop-nav";
import { PropertyMegaMenu } from "./property-mega-menu";

export interface HeaderMobileMenuProps {
  open: boolean;
  onClose: () => void;
  isActive: (href: string) => boolean;
  navLinks: NavLink[];
  initials: string;
  isAuthenticated: boolean | null;
  mounted: boolean;
}

export function HeaderMobileMenu({
  open,
  onClose,
  isActive,
  navLinks,
  initials,
  isAuthenticated,
  mounted,
}: HeaderMobileMenuProps) {
  const t = useTranslations("public");
  const [megaOpen, setMegaOpen] = useState(false);
  const propertyTrigger = useRef<HTMLButtonElement>(null);
  const user = useUserStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const router = useRouter();

  const codes = user?.roles?.map((r) => r.code) ?? [];
  const portalEntry = getPortalEntry(codes);

  useEffect(() => {
    if (!open) setMegaOpen(false);
  }, [open]);

  return (
    <div
      id="public-mobile-menu"
      className={cn(
        "absolute inset-x-0 top-full overflow-hidden border-b border-black/10 bg-white text-[#163321] transition-[max-height,opacity,visibility] duration-300 ease-out motion-reduce:transition-none lg:hidden",
        open
          ? "max-h-[calc(100dvh-4rem)] overflow-y-auto opacity-100 shadow-lg"
          : "invisible max-h-0 border-b-0 opacity-0"
      )}
    >
      <nav className="flex flex-col gap-1 px-6 py-4">
        <div
          className="flex flex-col"
          onKeyDown={(event) => {
            if (event.key === "Escape" && megaOpen) {
              event.preventDefault();
              setMegaOpen(false);
              propertyTrigger.current?.focus({ preventScroll: true });
            }
          }}
        >
          <button
            ref={propertyTrigger}
            type="button"
            aria-expanded={megaOpen}
            aria-controls={megaOpen ? "mobile-property-menu" : undefined}
            onClick={() => setMegaOpen((expanded) => !expanded)}
            className={cn(
              "flex items-center justify-between gap-2 rounded-lg px-4 py-3 text-left text-sm font-medium transition-colors focus-visible:outline-2",
              megaOpen
                ? "bg-[#092909]/5 text-[#092909]"
                : "text-black/80 hover:bg-black/5 hover:text-[#092909]"
            )}
          >
            {t("browseProperties")}
            <ChevronDown
              size={14}
              aria-hidden="true"
              className={cn("shrink-0 transition-transform duration-200 motion-reduce:transition-none", megaOpen && "rotate-180")}
            />
          </button>
          {megaOpen && (
            <div id="mobile-property-menu" className="pt-3">
              <PropertyMegaMenu onNavigate={onClose} />
            </div>
          )}
        </div>

        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={onClose}
            className={cn(
              "rounded-lg px-4 py-3 text-sm font-medium transition-colors",
              isActive(link.href)
                ? "bg-[#092909]/5 text-[#092909]"
                : "text-black/80 hover:bg-black/5 hover:text-[#092909]"
            )}
          >
            {link.label}
          </Link>
        ))}

        <div className="mt-3 flex flex-col gap-2 border-t border-black/10 pt-4">
          {mounted && isAuthenticated ? (
            <>
              <div className="flex items-center gap-3 rounded-lg bg-black/5 px-4 py-3">
                <Avatar className="size-9 rounded-full overflow-hidden">
                  {user?.avatarFile?.url && (
                    <AvatarImage src={user.avatarFile?.url} alt={user?.fullName ?? "User"} />
                  )}
                  <AvatarFallback className="flex size-9 items-center justify-center rounded-full bg-[#092909]/10 text-xs font-medium text-[#092909]">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-foreground">
                    {user?.fullName ?? "User"}
                  </span>
                  <span className="text-xs text-black/50">{user?.email}</span>
                </div>
              </div>

              {portalEntry && (
                <button
                  onClick={() => {
                    router.push(`/${portalEntry.slug}`);
                    onClose();
                  }}
                  className="flex items-center justify-center gap-2 rounded-lg bg-[#092909] px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-[#092909]/90"
                >
                  <portalEntry.icon size={16} />
                  {portalEntry.label}
                </button>
              )}

              <button
                onClick={() => {
                  logout();
                  router.push("/login");
                  onClose();
                }}
                className="flex items-center justify-center gap-2 rounded-lg border border-black/15 px-4 py-3 text-sm font-medium text-black/70 transition-colors hover:bg-black/5"
              >
                <LogOut size={16} />
                {t("header.logout")}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                onClick={onClose}
                className="rounded-lg border border-black/15 px-4 py-3 text-center text-sm font-medium text-black/70 transition-colors hover:bg-black/5"
              >
                {t("signIn")}
              </Link>
              <Link
                href="/register"
                onClick={onClose}
                className="flex items-center justify-center gap-2 rounded-lg bg-[#092909] px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-[#092909]/90"
              >
                {t("signUp")}
                <ArrowUpRight size={14} />
              </Link>
            </>
          )}
        </div>
      </nav>
    </div>
  );
}
