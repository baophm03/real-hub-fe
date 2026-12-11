import type { ReactNode } from "react";
import { ChartCard } from "./chart-card";
import { TrendChart } from "./trend-chart";
import { BreakdownChart } from "./breakdown-chart";
import { BarBreakdown } from "./bar-breakdown";
import {
  dealStatusLabels,
  leadStatusConfigLabels,
  publicationLabels,
  verificationLabels,
} from "./constants";
import type { ChartsData } from "./types";

interface DashboardChartsProps {
  charts?: ChartsData;
  isLoading: boolean;
  isOwnerPortal: boolean;
  isSalesPortal: boolean;
  /** Danh sách nguồn khách gần đây — đặt chung lưới để lấp đầy bố cục */
  recentLeads: ReactNode;
}

const DEALS_COLOR = "#2a5f3f";
const LEADS_COLOR = "#1F6C9F";

/** Lưới 3 cột (xl) / 2 cột (md): biểu đồ rộng chiếm 2 cột, biểu đồ phân loại chiếm 1 cột. */
export function DashboardCharts({ charts, isLoading, isOwnerPortal, isSalesPortal, recentLeads }: DashboardChartsProps) {
  const wide = "md:col-span-2";

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[wide, "", "", wide].map((cls, i) => (
          <div key={i} className={`h-[360px] animate-pulse rounded-2xl bg-surface-muted ${cls}`} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 animate-fade-up-delay-2">
      {isOwnerPortal ? (
        <>
          <ChartCard title="BĐS theo trạng thái xuất bản">
            <BreakdownChart data={charts?.myPropertiesByPublication ?? []} labels={publicationLabels} />
          </ChartCard>
          <ChartCard title="BĐS theo trạng thái duyệt">
            <BreakdownChart data={charts?.propertiesByVerification ?? []} labels={verificationLabels} />
          </ChartCard>
          <div className="md:col-span-2 xl:col-span-1">{recentLeads}</div>
        </>
      ) : isSalesPortal ? (
        <>
          <ChartCard title="Xu hướng giao dịch" description="Số giao dịch mới trong 6 tháng gần nhất" className={wide}>
            <TrendChart series={[{ key: "deals", label: "Giao dịch", color: DEALS_COLOR, data: charts?.dealsTrend ?? [] }]} />
          </ChartCard>
          <ChartCard title="Giao dịch theo trạng thái">
            <BarBreakdown data={charts?.dealsByStatus ?? []} labels={dealStatusLabels} />
          </ChartCard>
          <ChartCard title="Nguồn khách hàng theo trạng thái">
            <BarBreakdown data={charts?.leadsByStatus ?? []} labels={leadStatusConfigLabels} />
          </ChartCard>
          <div className={wide}>{recentLeads}</div>
        </>
      ) : (
        <>
          <ChartCard
            title="Xu hướng 6 tháng"
            description="Nguồn khách hàng và giao dịch mới theo tháng"
            className={wide}
          >
            <TrendChart
              series={[
                { key: "leads", label: "Nguồn khách hàng", color: LEADS_COLOR, data: charts?.leadsTrend ?? [] },
                { key: "deals", label: "Giao dịch", color: DEALS_COLOR, data: charts?.dealsTrend ?? [] },
              ]}
            />
          </ChartCard>
          <ChartCard title="BĐS theo trạng thái duyệt">
            <BreakdownChart data={charts?.propertiesByVerification ?? []} labels={verificationLabels} />
          </ChartCard>
          <ChartCard title="Giao dịch theo trạng thái">
            <BarBreakdown data={charts?.dealsByStatus ?? []} labels={dealStatusLabels} />
          </ChartCard>
          <div className={wide}>{recentLeads}</div>
        </>
      )}
    </div>
  );
}
