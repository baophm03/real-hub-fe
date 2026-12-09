import { getTranslations } from "next-intl/server";

const stats = [
  { value: "121+", label: "statsProperties" },
  { value: "20+", label: "statsCustomers" },
  { value: "18+", label: "statsDeals" },
  { value: "12+", label: "statsAgency" },
] as const;

export async function StatsBar() {
  const t = await getTranslations("public.home");

  return (
    <ul role="list" className="mt-10 grid grid-cols-2 gap-x-4 gap-y-6 border-t border-white/30 pt-6 sm:grid-cols-4 sm:pt-8 lg:mt-14">
      {stats.map(({ value, label }) => (
        <li key={label} className="flex flex-col gap-1">
          <span className="text-[clamp(2rem,4vw,3.375rem)] leading-none font-semibold tracking-tight tabular-nums">
            {value}
          </span>
          <span className="text-sm font-medium text-white/90 sm:text-base">
            {t(label)}
          </span>
        </li>
      ))}
    </ul>
  );
}