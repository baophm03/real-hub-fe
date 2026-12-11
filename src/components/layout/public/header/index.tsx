"use client";

import { useState, useEffect, useRef } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Menu, X } from "lucide-react";
import { useAuthStore } from "@/lib/stores/auth-store";
import { useUserStore } from "@/lib/stores/user-store";
import { HeaderDesktopNav, useNavLinks } from "./components/header-desktop-nav";
import { HeaderMobileMenu } from "./components/header-mobile-menu";
import { HeaderAuthDropdown, HeaderGuestActions } from "./components/header-auth-dropdown";
import { LanguageSwitcher } from "./components/language-switcher";
import { NotificationMenu } from "@/components/layout/portal/notification-menu";
import { getPortalEntry } from "@/config/portal-entry";
import { cn } from "@/lib/utils";
import brandStyles from "@/components/shared/brand-mark.module.css";

export function PublicHeader() {
  const t = useTranslations("public");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const overHero = pathname === "/" && !scrolled && !mobileOpen;

  const navLinks = useNavLinks();

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useUserStore((s) => s.user);
  const portalSlug = getPortalEntry(user?.roles?.map((r) => r.code))?.slug;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;

    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnDesktop = () => {
      if (desktop.matches) setMobileOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, [mobileOpen]);

  useEffect(() => {
    if (pathname !== "/") return;

    const updateScroll = () => setScrolled(window.scrollY > 24);
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    window.addEventListener("pageshow", updateScroll);
    return () => {
      window.removeEventListener("scroll", updateScroll);
      window.removeEventListener("pageshow", updateScroll);
    };
  }, [pathname]);

  const isActive = (href: string) => {
    if (href === "/projects") return pathname.startsWith("/projects");
    if (href === "/news") return pathname.startsWith("/news");
    return pathname === href;
  };
  const isListingsActive = pathname.startsWith("/listings");

  const initials =
    user?.fullName
      ?.split(" ")
      .slice(-2)
      .map((n) => n[0])
      .join("")
      .toUpperCase() ?? "U";

  return (
    <header
      data-over-hero={overHero}
      onKeyDown={(event) => {
        if (event.key === "Escape" && mobileOpen && !event.defaultPrevented) {
          setMobileOpen(false);
          menuButton.current?.focus();
        }
      }}
      className={cn(
        "sticky top-0 z-40 shrink-0 border-b transition-[background-color,border-color,box-shadow,color] duration-300 ease-out motion-reduce:transition-none",
        overHero
          ? "border-transparent bg-transparent text-white"
          : "border-[#e9ece7] bg-white text-[#163321] shadow-sm",
      )}
    >
      <div className="mx-auto flex h-[calc(4rem-1px)] w-full max-w-7xl items-center justify-between gap-3 px-5 sm:px-8 lg:px-12">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 sm:gap-2.5"
        >
          <span aria-hidden="true" className={cn(brandStyles.mark, "h-8 sm:h-9")} />
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="font-serif text-lg leading-none font-semibold tracking-tight">
              RealHub
            </span>
            <span className="text-[9px] leading-tight font-medium uppercase opacity-80 min-[360px]:tracking-[0.08em] sm:whitespace-nowrap sm:tracking-[0.2em]">
              {t("header.subtitle")}
            </span>
          </span>
        </Link>

        <HeaderDesktopNav
          key={pathname}
          isActive={isActive}
          isListingsActive={isListingsActive}
          navLinks={navLinks}
        />

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <LanguageSwitcher />

          {mounted && isAuthenticated && portalSlug && (
            <NotificationMenu variant="public" portal={portalSlug} overHero={overHero} />
          )}

          {mounted && isAuthenticated ? (
            !mobileOpen && <HeaderAuthDropdown initials={initials} />
          ) : (
            <HeaderGuestActions overHero={overHero} />
          )}

          <button
            ref={menuButton}
            type="button"
            className="flex size-10 items-center justify-center rounded-lg transition-colors hover:bg-current/10 focus-visible:outline-2 lg:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-controls="public-mobile-menu"
            aria-label={t(mobileOpen ? "header.closeMenu" : "header.openMenu")}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <HeaderMobileMenu
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        isActive={isActive}
        navLinks={navLinks}
        initials={initials}
        isAuthenticated={isAuthenticated}
        mounted={mounted}
      />
    </header>
  );
}
