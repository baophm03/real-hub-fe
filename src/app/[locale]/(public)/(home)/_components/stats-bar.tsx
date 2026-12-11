import { getTranslations } from "next-intl/server";
import { PLATFORM_STATS } from "@/components/shared/platform-stats";

export async function StatsBar() {
  const t = await getTranslations("public.home");

  return (
    <ul role="list" className="mt-10 grid grid-cols-2 gap-x-4 gap-y-6 border-t border-white/30 pt-6 sm:grid-cols-4 sm:pt-8 lg:mt-14">
      {PLATFORM_STATS.map((stat) => (
        <li key={stat.label} className="flex flex-col gap-1">
          <span className="text-[clamp(2rem,4vw,3.375rem)] leading-none font-semibold tracking-tight tabular-nums">
            {"valueKey" in stat ? t(stat.valueKey) : stat.value}
          </span>
          <span className="text-sm font-medium text-white/90 sm:text-base">
            {t(stat.label)}
          </span>
        </li>
      ))}
    </ul>
  );
}