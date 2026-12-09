import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { HeroSearch } from "./hero-search";
import { StatsBar } from "./stats-bar";

export async function Hero() {
  const t = await getTranslations("public");

  return (
    <section aria-labelledby="home-title" className="relative isolate -mt-16 bg-[#14251b] text-white">
      <Image
        src="/background/home-banner.webp"
        alt=""
        fill
        sizes="100vw"
        fetchPriority="high"
        className="-z-20 object-cover object-[58%_center] md:object-[65%_center]"
      />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(11,26,17,0.94)_0%,rgba(11,26,17,0.74)_35%,rgba(11,26,17,0.2)_76%),linear-gradient(180deg,rgba(8,20,13,0.45)_0%,transparent_32%,transparent_59%,rgba(8,20,13,0.82)_100%)]" />

      <div className="mx-auto flex min-h-[min(46rem,100svh)] w-full max-w-7xl flex-col justify-between px-5 pb-8 pt-28 sm:px-8 sm:pb-10 md:pt-36 lg:px-12 lg:pt-40">
        <div>
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.15em] text-[#ead8b7] sm:text-sm">
            {t("header.subtitle")}
          </p>
          <h1
            id="home-title"
            className="max-w-[13ch] font-serif text-[clamp(2.25rem,11.2vw,2.75rem)] leading-[0.97] font-medium tracking-[-0.045em] text-balance sm:text-[clamp(2.75rem,5.5vw,4.75rem)]"
          >
            {t("home.heroTitle")}
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-white/90 sm:text-lg">
            {t("home.heroSubtitle")}
          </p>
          <div className="mt-7">
            <HeroSearch />
          </div>
        </div>

        <StatsBar />
      </div>
    </section>
  );
}
