"use client";

import Link from "next/link";
import { CalendarClock, ShieldAlert, UserPlus, Wallet } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useGetApiDashboardSales } from "@/lib/api/endpoints/dashboard";
import { usePortalPath } from "@/lib/hooks/use-portal";
import { useUserStore } from "@/lib/stores/user-store";
import { formatPrice } from "@/utils/price";
import { BarBreakdown } from "../bar-breakdown";
import { BreakdownChart } from "../breakdown-chart";
import { ChartCard } from "../chart-card";
import { dealStatusLabels, formatNumber, leadStatusConfig, leadStatusConfigLabels } from "../constants";
import { Sparkline, StatCard } from "../stats-cards";
import { TrendChart } from "../trend-chart";
import { AppointmentRow, DashboardHeader, KpiSkeleton, PanelEmpty, RecentActivity, ViewAllLink } from "./shared";
import { unwrap, type SalesDashboardData } from "./types";

function daysLeft(iso: string) {
  const days = Math.ceil((new Date(iso).getTime() - Date.now()) / 86_400_000);
  return days <= 0 ? "Hết hạn hôm nay" : `Còn ${days} ngày`;
}

export function SalesDashboard() {
  const portalPath = usePortalPath();
  const isCollaborator = useUserStore((s) => s.user?.roles?.some((r) => r.code === "COLLABORATOR") ?? false);
  const { data: raw, isLoading } = useGetApiDashboardSales();
  const data = unwrap<SalesDashboardData>(raw);
  const k = data?.kpis;
  const strong = (value: string | number) => (
    <strong className="font-semibold text-foreground">{typeof value === "number" ? formatNumber(value) : value}</strong>
  );

  return (
    <div className="flex flex-col gap-6">
      <DashboardHeader
        title="Dashboard"
        description={
          isCollaborator
            ? "Khách bạn giới thiệu, lịch hẹn và hoa hồng của bạn."
            : "Việc cần làm hôm nay, pipeline khách hàng và hoa hồng của bạn."
        }
        monthLabel={data?.month.label}
      />

      {isLoading || !k ? (
        <KpiSkeleton />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 animate-fade-up-delay-1">
          <StatCard
            label="Lead mới được giao"
            value={formatNumber(k.newLeads)}
            icon={UserPlus}
            accent="blue"
            footer={
              isCollaborator
                ? <>Khách bạn giới thiệu: {strong(k.referredLeads)}</>
                : <>Đang chăm sóc: {strong(k.openLeads)} lead</>
            }
          />
          <StatCard
            label="Lead sắp hết bảo hộ"
            value={formatNumber(k.expiringLeads)}
            icon={ShieldAlert}
            accent="yellow"
            footer={k.expiringLeads > 0 ? "Liên hệ trong 3 ngày tới để giữ lead" : "Không có lead sắp hết hạn"}
          />
          <StatCard
            label="Lịch hẹn hôm nay"
            value={formatNumber(k.todayAppointments)}
            icon={CalendarClock}
            accent="purple"
            footer={<>Giao dịch đang chạy: {strong(k.activeDeals)} · Chốt tháng này: {strong(k.successThisMonth)}</>}
          />
          <StatCard
            label="Hoa hồng tháng này"
            value={formatPrice(k.commissionConfirmedThisMonth)}
            icon={Wallet}
            accent="green"
            visual={data.successTrend.length > 1 && <Sparkline data={data.successTrend} accent="green" />}
            footer={<>Dự kiến chờ chốt: {strong(formatPrice(k.commissionPending))}</>}
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 animate-fade-up-delay-2">
        <ChartCard
          title="Giao dịch thành công"
          description="Số giao dịch bạn chốt thành công trong 6 tháng"
          className="lg:col-span-2"
          action={<ViewAllLink href={portalPath("/deals")} />}
        >
          <TrendChart series={[{ key: "success", label: "Thành công", color: "#2a5f3f", data: data?.successTrend ?? [] }]} />
        </ChartCard>
        <ChartCard title="Pipeline lead" description="Lead bạn đang phụ trách theo trạng thái">
          <BarBreakdown data={data?.leadsByStatus ?? []} labels={leadStatusConfigLabels} />
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard title="Lịch hẹn sắp tới" action={<ViewAllLink href={portalPath("/appointments")} />}>
          {data?.schedule.length ? (
            <div className="flex flex-col divide-y divide-border">
              {data.schedule.map((a) => (
                <AppointmentRow
                  key={a.id}
                  appointment={a}
                  href={portalPath(`/appointments/${a.id}`)}
                  subtitle={a.customer?.fullName ?? a.property?.title}
                />
              ))}
            </div>
          ) : (
            <PanelEmpty icon={<CalendarClock size={18} />} title="Chưa có lịch hẹn" description="Lịch hẹn với khách sẽ hiển thị tại đây." />
          )}
        </ChartCard>

        <ChartCard title="Lead sắp hết bảo hộ" description="Ưu tiên liên hệ để không mất quyền chăm sóc">
          {data?.expiringLeads.length ? (
            <div className="flex flex-col divide-y divide-border">
              {data.expiringLeads.map((l) => (
                <Link key={l.id} href={portalPath(`/leads/${l.id}`)} className="group flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate text-sm font-medium group-hover:underline">{l.customer?.fullName ?? l.leadCode}</span>
                    <span className="font-mono text-[11px] text-foreground-muted">{l.leadCode}</span>
                  </span>
                  <Badge variant="yellow">{daysLeft(l.protectionUntil)}</Badge>
                </Link>
              ))}
            </div>
          ) : (
            <PanelEmpty icon={<ShieldAlert size={18} />} title="Không có lead sắp hết hạn" />
          )}
        </ChartCard>

        <ChartCard title="Giao dịch theo trạng thái">
          <BreakdownChart data={data?.dealsByStatus ?? []} labels={dealStatusLabels} />
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard title="Lead gần đây" action={<ViewAllLink href={portalPath("/leads")} />} className="lg:col-span-2">
          {data?.recentLeads.length ? (
            <div className="flex flex-col divide-y divide-border">
              {data.recentLeads.map((l) => {
                const status = leadStatusConfig[l.status] ?? { label: l.status, variant: "default" as const };
                return (
                  <Link key={l.id} href={portalPath(`/leads/${l.id}`)} className="group flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-muted text-xs font-semibold">
                        {(l.customer?.fullName ?? l.leadCode).charAt(0).toUpperCase()}
                      </span>
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span className="truncate text-sm font-medium group-hover:underline">{l.customer?.fullName ?? l.leadCode}</span>
                        <span className="truncate text-xs text-foreground-muted">
                          {[l.leadCode, l.property?.title].filter(Boolean).join(" · ")}
                        </span>
                      </span>
                    </span>
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </Link>
                );
              })}
            </div>
          ) : (
            <PanelEmpty icon={<UserPlus size={18} />} title="Chưa có lead nào" description="Lead được phân cho bạn sẽ hiển thị tại đây." />
          )}
        </ChartCard>
        <RecentActivity />
      </div>
    </div>
  );
}
