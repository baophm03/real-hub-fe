"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Pagination } from "@/components/shared/pagination";

export function ListingsPagination({ page, totalPages }: { page: number; totalPages: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (totalPages <= 1) return null;

  const handleChangePage = (next: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (next <= 1) params.delete("page");
    else params.set("page", String(next));
    const qs = params.toString().replace(/%2C/g, ",");
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  return (
    <div className="flex justify-center pt-2">
      <Pagination page={page} pageCount={totalPages} onChangePage={handleChangePage} />
    </div>
  );
}
