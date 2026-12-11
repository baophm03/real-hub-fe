"use client";

import Link from "next/link";
import { AlertTriangle, Building2, CalendarClock, Handshake, MessageSquareText, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { useGetApiDashboardOwner } from "@/lib/api/endpoints/dashboard";
import { usePortalPath } from "@/lib/hooks/use-portal";
import { formatDateTime } from "@/utils";
import { BreakdownChart } from "../breakdown-chart";
import { ChartCard } from "../chart-card";
import { dealStatusLabels, formatNumber, publicationLabels, verificationLabels } from "../constants";
import { Ring, Sparkline, StatCard } from "../stats-cards";
import { TrendChart } from "../trend-chart";
import { DashboardHeader, KpiSkeleton, PanelEmpty, RecentActivity, ViewAllLink, formatAppointmentTime } from "./shared";
import { unwrap, type OwnerDashboardData } from "./types";

const verificationBadge: Record<string, "red" | "default" | "outline"> = {
  REJECTED: "red",
  DRAFT: "outline",
};

export function OwnerDashboard() {
  const portalPath = usePortalPath();
  const { data: raw, isLoading } = useGetApiDashboardOwner();
  const data = unwrap<OwnerDashboardData>(raw);
  const k = data?.kpis;
  const strong = (n: number) => <strong className="font-semibold text-foreground">{formatNumber(n)}</strong>;
  const pct = (part: number, total: number) => (total ? Math.round((part / total) * 100) : 0);

  return (
    <div className="flex flex-col gap-6">
      <DashboardHeader
        title="Dashboard"
        description="Tình trạng BĐS của bạn, lượt quan tâm từ khách và các giao dịch đang diễn ra."
        monthLabel={data?.month.label}
        actions={
          <Link href={portalPath("/properties/new")} className={buttonVariants({ variant: "default", size: "sm" })}>
            <Plus size={14} />
            Đăng BĐS
          </Link>
        }
      />

      {isLoading || !k ? (
        <KpiSkeleton />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 animate-fade-up-delay-1">
          <StatCard
            label="BĐS của tôi"
            value={formatNumber(k.totalProperties)}
            icon={Building2}
            accent="green"
            visual={k.totalProperties > 0 && <Ring percent={pct(k.published, k.totalProperties)} accent="green" />}
            footer={<>{strong(k.published)} đang hiển thị công khai</>}
          />
          <StatCard
            label="Cần xử lý"
            value={formatNumber(k.pendingReview + k.rejected)}
            icon={AlertTriangle}
            accent="yellow"
            footer={<>Chờ duyệt {strong(k.pendingReview)} · Bị từ chối {strong(k.rejected)}</>}
          />
          <StatCard
            label="Lượt liên hệ tháng này"
            value={formatNumber(k.contactsThisMonth)}
            icon={MessageSquareText}
            accent="blue"
            visual={data.contactsTrend.length > 1 && <Sparkline data={data.contactsTrend} accent="blue" />}
            footer={<>Chưa đọc: {strong(k.unreadContacts)}</>}
          />
          <StatCard
            label="Lịch xem nhà sắp tới"
            value={formatNumber(k.upcomingViewings)}
            icon={CalendarClock}
            accent="purple"
            footer={<>Giao dịch đang chạy: {strong(k.activeDeals)}</>}
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 animate-fade-up-delay-2">
        <ChartCard
          title="Lượt khách quan tâm"
          description="Số yêu cầu tư vấn trên BĐS của bạn trong 6 tháng"
          className="lg:col-span-2"
          action={<ViewAllLink href={portalPath("/consultations")} />}
        >
          <TrendChart series={[{ key: "contacts", label: "Yêu cầu tư vấn", color: "#1F6C9F", data: data?.contactsTrend ?? [] }]} />
        </ChartCard>
        <ChartCard title="Trạng thái duyệt">
          <BreakdownChart data={data?.byVerification ?? []} labels={verificationLabels} />
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard
          title="BĐS cần hoàn thiện"
          description="Bản nháp hoặc bị từ chối — cập nhật để gửi duyệt lại"
          action={<ViewAllLink href={portalPath("/properties")} />}
        >
          {data?.needsAttention.length ? (
            <div className="flex flex-col divide-y divide-border">
              {data.needsAttention.map((p) => (
                <Link key={p.id} href={portalPath(`/properties/${p.id}`)} className="group flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate text-sm font-medium group-hover:underline">{p.title}</span>
                    <span className="font-mono text-[11px] text-foreground-muted">{p.propertyCode}</span>
                  </span>
                  <Badge variant={verificationBadge[p.verificationStatus] ?? "outline"}>
                    {verificationLabels[p.verificationStatus] ?? p.verificationStatus}
                  </Badge>
                </Link>
              ))}
            </div>
          ) : (
            <PanelEmpty icon={<Building2 size={18} />} title="Mọi BĐS đều ổn" description="Không có BĐS nào cần bạn bổ sung." />
          )}
        </ChartCard>

        <ChartCard title="Lịch xem nhà sắp tới" action={<ViewAllLink href={portalPath("/appointments")} />}>
          {data?.upcomingViewings.length ? (
            <div className="flex flex-col divide-y divide-border">
              {data.upcomingViewings.map((a) => (
                <Link key={a.id} href={portalPath(`/appointments/${a.id}`)} className="group flex flex-col gap-0.5 py-3 first:pt-0 last:pb-0">
                  <span className="truncate text-sm font-medium group-hover:underline">{a.property?.title ?? a.title}</span>
                  <span className="text-xs text-foreground-muted">{formatAppointmentTime(a.scheduledAt)}</span>
                </Link>
              ))}
            </div>
          ) : (
            <PanelEmpty icon={<CalendarClock size={18} />} title="Chưa có lịch xem nhà" />
          )}
        </ChartCard>

        <ChartCard title="Trạng thái hiển thị">
          <BreakdownChart data={data?.byPublication ?? []} labels={publicationLabels} />
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard
          title="Giao dịch trên BĐS của bạn"
          action={<ViewAllLink href={portalPath("/deals")} />}
          className="lg:col-span-2"
        >
          {data?.recentDeals.length ? (
            <div className="flex flex-col divide-y divide-border">
              {data.recentDeals.map((d) => (
                <Link key={d.id} href={portalPath(`/deals/${d.id}`)} className="group flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <span className="flex min-w-0 items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent-yellow text-accent-yellow-text">
                      <Handshake size={16} />
                    </span>
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="truncate text-sm font-medium group-hover:underline">{d.property?.title ?? d.dealCode}</span>
                      <span className="font-mono text-[11px] text-foreground-muted">{d.dealCode} · {formatDateTime(d.updatedAt)}</span>
                    </span>
                  </span>
                  <Badge variant="outline">{dealStatusLabels[d.status] ?? d.status}</Badge>
                </Link>
              ))}
            </div>
          ) : (
            <PanelEmpty icon={<Handshake size={18} />} title="Chưa có giao dịch" />
          )}
        </ChartCard>
        <RecentActivity />
      </div>
    </div>
  );
}
