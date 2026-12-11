"use client";

import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { PropertyMegaMenu } from "./property-mega-menu";

export interface NavLink {
  label: string;
  href: string;
}

export interface HeaderDesktopNavProps {
  isActive: (href: string) => boolean;
  isListingsActive: boolean;
  navLinks: NavLink[];
}

export function useNavLinks() {
  const t = useTranslations("public");
  return [
    { label: t("nav.projects"), href: "/projects" },
    { label: t("nav.news"), href: "/news/all" },
    { label: t("nav.about"), href: "/about" },
    { label: t("nav.contact"), href: "/contact" },
  ];
}

export function HeaderDesktopNav({ isActive, isListingsActive, navLinks }: HeaderDesktopNavProps) {
  const t = useTranslations("public");
  const [megaOpen, setMegaOpen] = useState(false);
  const megaRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!megaOpen) return;

    const closeOnOutsidePress = (event: PointerEvent) => {
      if (event.target instanceof Node && !megaRef.current?.contains(event.target)) {
        setMegaOpen(false);
      }
    };
    const desktop = window.matchMedia("(min-width: 64rem)");
    const closeOnMobile = () => {
      if (!desktop.matches) setMegaOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsidePress);
    desktop.addEventListener("change", closeOnMobile);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePress);
      desktop.removeEventListener("change", closeOnMobile);
    };
  }, [megaOpen]);

  function closeAndRestoreFocus() {
    setMegaOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  }

  return (
    <nav className="ml-auto hidden items-center gap-1 lg:flex xl:gap-2">
      {megaOpen && (
        <div aria-hidden="true" className="fixed inset-x-0 top-16 bottom-0 bg-[#101f17]/25 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-200" />
      )}
      <div
        ref={megaRef}
        onBlur={(event) => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
            setMegaOpen(false);
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && megaOpen) {
            event.preventDefault();
            closeAndRestoreFocus();
          }
        }}
      >
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setMegaOpen((open) => !open)}
          aria-expanded={megaOpen}
          aria-controls={megaOpen ? "desktop-property-menu" : undefined}
          className="group relative flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition-colors hover:bg-current/10 focus-visible:outline-2 aria-expanded:bg-current/10 xl:px-3"
        >
          {t("browseProperties")}
          <ChevronDown
            size={12}
            aria-hidden="true"
            className={cn("transition-transform duration-200 motion-reduce:transition-none", megaOpen && "rotate-180")}
          />
          <span
            className={cn(
              "absolute bottom-0.5 left-1/2 h-px -translate-x-1/2 bg-current transition-[width] duration-300 motion-reduce:transition-none",
              isListingsActive ? "w-5" : "w-0 group-hover:w-5"
            )}
          />
        </button>

        {megaOpen && (
          <div className="pointer-events-none absolute inset-x-0 top-full z-10 mx-auto w-full max-w-7xl px-12 pt-2">
            <div
              id="desktop-property-menu"
              className="pointer-events-auto max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain rounded-xl border border-[#e2e9de] bg-white shadow-xl shadow-[#102416]/15 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-1 motion-safe:duration-200"
            >
              <PropertyMegaMenu onNavigate={closeAndRestoreFocus} />
            </div>
          </div>
        )}
      </div>

      {/* Regular Nav Links */}
      {navLinks.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="group relative whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition-colors hover:bg-current/10 focus-visible:outline-2 xl:px-3"
        >
          {link.label}
          <span
            className={cn(
              "absolute bottom-0.5 left-1/2 h-px -translate-x-1/2 bg-current transition-[width] duration-300 motion-reduce:transition-none",
              isActive(link.href) ? "w-5" : "w-0 group-hover:w-5"
            )}
          />
        </Link>
      ))}
    </nav>
  );
}
