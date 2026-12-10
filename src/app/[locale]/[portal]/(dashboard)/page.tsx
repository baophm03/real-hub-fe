"use client";

import {
  useGetApiDashboardSummary,
  useGetApiDashboardRecentLeads,
  useGetApiDashboardCharts,
} from "@/lib/api/endpoints/dashboard";
import type { DashboardSummary } from "@/lib/api/types/dashboard";
import { usePortalSlug } from "@/lib/hooks/use-portal";
import { StatsCards } from "./_components/stats-cards";
import { DashboardCharts } from "./_components/dashboard-charts";
import { RecentLeads } from "./_components/recent-leads";
import { CustomerDashboard } from "./_components/role/customer-dashboard";
import { OwnerDashboard } from "./_components/role/owner-dashboard";
import { SalesDashboard } from "./_components/role/sales-dashboard";
import { DashboardHeader } from "./_components/role/shared";
import type { ChartsData, DashboardLead } from "./_components/types";

/** Dashboard quản trị (SUPER_ADMIN / OPERATOR / AGENCY_ADMIN / TEAM_LEADER) — số liệu theo phạm vi quyền. */
function AdminDashboard() {
  const { data: summaryData } = useGetApiDashboardSummary();
  const summary = (summaryData as unknown as DashboardSummary)?.data;

  const { data: leadsData } = useGetApiDashboardRecentLeads();
  const leads = ((leadsData as unknown as { data?: DashboardLead[] })?.data) || [];

  const { data: chartsRaw, isLoading: chartsLoading } = useGetApiDashboardCharts();
  const charts = (chartsRaw as unknown as { data?: ChartsData })?.data;

  return (
    <div className="flex flex-col gap-6">
      <DashboardHeader
        title="Dashboard"
        description="Tổng quan hoạt động bất động sản, khách hàng và giao dịch"
        monthLabel={summary?.month?.label}
      />

      <StatsCards summary={summary} charts={charts} />

      <DashboardCharts
        charts={charts}
        isLoading={chartsLoading}
        isOwnerPortal={false}
        isSalesPortal={false}
        recentLeads={<RecentLeads leads={leads} />}
      />
    </div>
  );
}

export default function DashboardPage() {
  const portalSlug = usePortalSlug();

  if (portalSlug === "customer-portal") return <CustomerDashboard />;
  if (portalSlug === "owner-portal") return <OwnerDashboard />;
  if (portalSlug === "sales-portal") return <SalesDashboard />;
  return <AdminDashboard />;
}
