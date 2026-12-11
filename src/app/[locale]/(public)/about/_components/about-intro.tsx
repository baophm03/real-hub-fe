"use client";

import { motion } from "framer-motion";
import { ArrowDown, Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { RevealSection } from "@/components/shared/reveal-section";
import { PLATFORM_STATS } from "@/components/shared/platform-stats";
import { cn } from "@/lib/utils";

const MAIN_IMAGE = "/background/home/home1.jpg";
const OVERLAY_IMAGE = "/background/home-banner.webp";

/** Section đầu tiên trang About: nội dung + collage ảnh + hàng thống kê phân tách bằng đường kẻ. */
export function AboutIntro() {
  const t = useTranslations("public.about");
  const th = useTranslations("public.home");
  const points = [t("introPoint1"), t("introPoint2"), t("introPoint3")];

  return (
    <section className="container py-16 md:py-24">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        {/* Nội dung */}
        <RevealSection>
          <div className="flex flex-col items-start gap-6">
            <span className="w-fit rounded-full bg-primary/8 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-primary">
              {t("introEyebrow")}
            </span>
            <h2 className="font-serif text-3xl font-semibold leading-tight tracking-tighter text-balance md:text-5xl">
              {t("introTitle")}
            </h2>
            <p className="max-w-[56ch] text-base leading-relaxed text-foreground-muted md:text-lg">
              {t("introDesc")}
            </p>
            <ul className="flex flex-col gap-3">
              {points.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm leading-relaxed text-foreground md:text-[15px]">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
            <a
              href="#ecosystem"
              className="group inline-flex items-center gap-2 border-b border-primary/40 pb-1 text-sm font-medium text-primary transition-colors hover:border-primary"
            >
              {t("introMore")}
              <ArrowDown size={16} className="transition-transform duration-300 group-hover:translate-y-0.5" />
            </a>
          </div>
        </RevealSection>

        {/* Collage ảnh */}
        <RevealSection delay={0.15}>
          <div className="relative mx-auto w-full max-w-[520px]">
            <motion.div
              whileHover={{ scale: 1.01 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="relative aspect-[4/5] overflow-hidden rounded-2xl md:aspect-[4/4.6]"
            >
              <div
                role="img"
                aria-label={t("introTitle")}
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${MAIN_IMAGE})` }}
              />
            </motion.div>

            {/* Ảnh phụ chồng lệch xuống dưới bên trái */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="absolute -bottom-8 -left-4 w-[46%] overflow-hidden rounded-xl border-4 border-background shadow-[0_16px_40px_-12px_rgba(0,0,0,0.2)] md:-left-10 md:w-[44%]"
            >
              <div className="aspect-[4/3] bg-cover bg-center" style={{ backgroundImage: `url(${OVERLAY_IMAGE})` }} />
            </motion.div>
          </div>
        </RevealSection>
      </div>

      {/* Hàng thống kê — phân tách bằng đường kẻ, dùng chung số liệu với trang chủ */}
      <RevealSection className="mt-20 md:mt-28">
        <div className="grid grid-cols-2 lg:grid-cols-4">
          {PLATFORM_STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className={cn(
                "flex flex-col gap-2 px-2 py-8 text-center md:py-10",
                i > 0 && "border-l border-border",
                i === 2 && "max-lg:border-l-0 max-lg:border-t max-lg:border-border",
                i === 3 && "max-lg:border-t max-lg:border-border",
              )}
            >
              <span className="font-serif text-4xl font-semibold tabular-nums tracking-tight md:text-5xl">
                {"valueKey" in stat ? th(stat.valueKey) : stat.value}
              </span>
              <span className="text-[11px] font-medium uppercase tracking-[0.15em] text-foreground-muted">
                {th(stat.label)}
              </span>
            </motion.div>
          ))}
        </div>
      </RevealSection>
    </section>
  );
}
