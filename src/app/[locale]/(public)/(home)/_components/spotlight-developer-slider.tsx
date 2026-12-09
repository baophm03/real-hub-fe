"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Building2, CalendarCheck, Layers, MapPin, Wallet, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Project } from "@/lib/api/types/projects";
import { DeveloperLogo } from "@/components/shared/developer-logo";
import { getProjectImage, getProjectPriceRange, getProjectScale } from "@/utils/project-helpers";
import { formatLocationShort } from "@/utils";

export interface SpotlightDeveloper {
  name: string;
  projects: Project[];
}

interface Props {
  developers: SpotlightDeveloper[];
}

const FALLBACK = "/image-fallback.jpg";
const AUTOPLAY_MS = 6000;

function developerImage(d: SpotlightDeveloper) {
  for (const p of d.projects) {
    const url = getProjectImage(p);
    if (url) return url;
  }
  return null;
}

function stripHtml(html: string) {
  return html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
}

function provinceLabel(project: Project) {
  const name = project.province?.name ?? project.district?.name;
  return name?.replace(/^Tỉnh\s+/i, "").replace(/^Thành phố\s+/i, "TP. ") ?? null;
}

function propertyTypes(project: Project) {
  const names = new Set<string>();
  for (const p of project.properties ?? []) if (p.propertyType?.name) names.add(p.propertyType.name.toLowerCase());
  return [...names].slice(0, 3);
}

function IconChip({ icon: Icon, size = 16, small }: { icon: LucideIcon; size?: number; small?: boolean }) {
  return (
    <span className={`flex ${small ? "h-7 w-7 rounded-lg" : "h-9 w-9 rounded-xl"} shrink-0 items-center justify-center border border-[#ead8b7]/20 bg-[#ead8b7]/[0.08] text-[#ead8b7]`}>
      <Icon size={size} strokeWidth={1.6} />
    </span>
  );
}

export function SpotlightDeveloperSlider({ developers }: Props) {
  const t = useTranslations("public.home");
  const tp = useTranslations("public");
  const [active, setActive] = useState(0);

  const slides = useMemo(
    () => developers.flatMap((d) => d.projects.map((project) => ({ project, developer: d }))),
    [developers],
  );

  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const id = setTimeout(() => setActive((i) => (i + 1) % slides.length), AUTOPLAY_MS);
    return () => clearTimeout(id);
  }, [active, paused, slides.length]);

  const current = slides[active] ?? slides[0];
  const { project, developer } = current;
  const pad = (n: number) => String(n).padStart(2, "0");

  const intro = useMemo(() => {
    const desc = project.description ? stripHtml(project.description) : "";
    if (desc) return desc;
    const location = provinceLabel(project);
    const types = propertyTypes(project);
    const count = project._count?.properties ?? 0;
    return [
      location
        ? t("spotlightIntroLead", { name: project.name, developer: developer.name, location })
        : t("spotlightIntroLeadNoLocation", { name: project.name, developer: developer.name }),
      types.length > 0 && t("spotlightIntroTypes", { types: types.join(", ") }),
      count > 0 && t("spotlightIntroListings", { count }),
      t("spotlightIntroCta"),
    ]
      .filter(Boolean)
      .join(" ");
  }, [project, developer.name, t]);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative isolate overflow-hidden rounded-3xl bg-[#14251b] text-white shadow-[0_30px_80px_-40px_rgba(11,26,17,0.8)]">
      {/* Full-bleed background: ảnh dự án đang chọn, mờ dần về bên trái */}
      <AnimatePresence initial={false}>
        <motion.div
          key={project.id}
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ opacity: { duration: 0.9, ease: "easeOut" }, scale: { duration: 6, ease: "linear" } }}
          className="absolute inset-0 -z-20"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={getProjectImage(project) || FALLBACK}
            alt=""
            aria-hidden="true"
            onError={(e) => {
              if (!e.currentTarget.src.endsWith(FALLBACK)) e.currentTarget.src = FALLBACK;
            }}
            className="h-full w-full object-cover object-center"
          />
        </motion.div>
      </AnimatePresence>
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(20,37,27,0.1)_0px,rgba(20,37,27,0.75)_200px,#14251b_300px)] sm:bg-[linear-gradient(180deg,rgba(20,37,27,0.1)_0px,rgba(20,37,27,0.75)_260px,#14251b_360px)] lg:bg-[linear-gradient(90deg,#14251b_0%,rgba(20,37,27,0.97)_30%,rgba(20,37,27,0.75)_48%,rgba(20,37,27,0.15)_75%,rgba(20,37,27,0)_100%)]" />
      <div className="pointer-events-none absolute inset-0 -z-10 hidden bg-[linear-gradient(180deg,rgba(11,26,17,0.35)_0%,transparent_25%,transparent_65%,rgba(11,26,17,0.7)_100%)] lg:block" />

      <div className="relative grid gap-8 p-6 sm:p-8 lg:min-h-[580px] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6 lg:p-12">
        {/* Info column */}
        <div className="flex min-w-0 flex-col justify-between gap-8">
          <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex min-w-0 items-center gap-3">
                <DeveloperLogo name={developer.name} imageUrl={developerImage(developer)} size="lg" />
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/50">
                    {t("spotlightDeveloper")}
                  </span>
                  <span className="truncate text-base font-semibold">{developer.name}</span>
                  <span className="flex items-center gap-1.5 text-xs text-white/55">
                    <Layers size={12} strokeWidth={1.8} className="text-[#ead8b7]" />
                    {t("spotlightProjectCount", { count: developer.projects.length })}
                  </span>
                </div>
              </div>
              <span className="shrink-0 font-mono text-xs text-white/50">
                <span className="text-white">{pad(active + 1)}</span> / {pad(slides.length)}
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col gap-5"
              >
                <h3 className="font-serif text-3xl font-medium leading-[1.05] tracking-[-0.03em] text-balance sm:text-4xl lg:text-5xl">
                  {project.name}
                </h3>
                <p className="flex items-center gap-3 text-sm text-white/75">
                  <IconChip icon={MapPin} />
                  <span className="line-clamp-2">{formatLocationShort(project, tp("common.updating"))}</span>
                </p>

                <div className="flex flex-col gap-2 border-l-2 border-[#ead8b7]/40 pl-4">
                  <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#ead8b7]/80">
                    {t("spotlightIntroLabel")}
                  </span>
                  <p className="line-clamp-4 max-w-[56ch] text-sm leading-relaxed text-white/70">{intro}</p>
                </div>

                <dl className="grid grid-cols-3 gap-4 border-y border-white/10 py-5">
                  {[
                    { icon: Wallet, label: t("spotlightPrice"), value: getProjectPriceRange(project), accent: true },
                    { icon: Building2, label: t("spotlightScale"), value: getProjectScale(project) },
                    { icon: CalendarCheck, label: t("spotlightHandover"), value: project.handoverDate ?? tp("common.updating") },
                  ].map(({ icon, label, value, accent }) => (
                    <div key={label} className="flex min-w-0 flex-col gap-2.5">
                      <div className="flex items-center gap-2">
                        <IconChip icon={icon} size={14} small />
                        <dt className="text-[10px] uppercase tracking-[0.16em] text-white/45">{label}</dt>
                      </div>
                      <dd className={`line-clamp-2 text-sm font-semibold leading-snug ${accent ? "text-[#ead8b7]" : "text-white"}`}>{value}</dd>
                    </div>
                  ))}
                </dl>

                <div>
                  <Link
                    href={`/projects/${project.code}`}
                    className="group inline-flex h-11 items-center gap-2 rounded-full bg-[#ead8b7] px-6 text-sm font-medium text-[#14251b] transition-colors hover:bg-white"
                  >
                    {t("spotlightViewProject")}
                    <ArrowUpRight size={16} strokeWidth={1.8} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {developers.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {developers.map((d) => {
                const first = slides.findIndex((s) => s.developer.name === d.name);
                const selected = d.name === developer.name;
                return (
                  <button
                    key={d.name}
                    type="button"
                    onClick={() => setActive(first)}
                    className={`inline-flex items-center gap-2 rounded-full border py-1 pl-1 pr-3.5 text-xs font-medium transition-colors ${
                      selected
                        ? "border-[#ead8b7] bg-[#ead8b7]/15 text-[#ead8b7]"
                        : "border-white/15 text-white/60 hover:border-white/40 hover:text-white"
                    }`}
                  >
                    <DeveloperLogo name={d.name} imageUrl={developerImage(d)} size="xs" className="!h-6 !w-6 !rounded-full" />
                    {d.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Khoảng trống để ảnh nền hiển thị (mobile: phía trên nội dung) */}
        <div aria-hidden="true" className="order-first h-[160px] sm:h-[220px] lg:order-none lg:h-auto" />
      </div>
    </div>
  );
}

