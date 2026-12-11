/** Số liệu nền tảng dùng chung cho trang chủ và trang giới thiệu (nhãn/giá trị dịch nằm trong namespace `public.home`). */
export const PLATFORM_STATS = [
  { value: "8000+", label: "statsProperties" },
  { value: "6000+", label: "statsCustomers" },
  { valueKey: "statsDealsValue", label: "statsDeals" },
  { value: "48+", label: "statsAgency" },
] as const;

export type PlatformStat = (typeof PLATFORM_STATS)[number];
