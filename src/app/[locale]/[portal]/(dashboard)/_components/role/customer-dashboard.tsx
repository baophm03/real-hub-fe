"use client";

import { Link } from "@/i18n/navigation";
import {
  CalendarClock,
  ClipboardList,
  Handshake,
  Heart,
  Mail,
  Phone,
  Search,
  Sparkles,
  UserRound,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useGetApiDashboardCustomer } from "@/lib/api/endpoints/dashboard";
import { usePortalPath } from "@/lib/hooks/use-portal";
import { useUserStore } from "@/lib/stores/user-store";
import { cn } from "@/lib/utils";
import { formatPriceWithTransaction } from "@/utils";
import { ChartCard } from "../chart-card";
import { formatNumber } from "../constants";
import { StatCard } from "../stats-cards";
import {
  AppointmentRow,
  DashboardHeader,
  KpiSkeleton,
  PanelEmpty,
  PropertyMiniCard,
  RecentActivity,
  ViewAllLink,
  formatAppointmentTime,
} from "./shared";
import { unwrap, type CustomerDashboardData, type DashboardDeal } from "./types";

/** Các bước giao dịch dưới góc nhìn khách hàng — gom nhiều trạng thái nội bộ về 4 mốc dễ hiểu. */
const DEAL_STEPS = ["Khởi tạo", "Giữ chỗ / đặt cọc", "Hợp đồng", "Hoàn tất"];
const DEAL_STEP_OF: Record<string, number> = {
  OPEN: 0,
  NEGOTIATING: 0,
  SOFT_RESERVED: 1,
  RESERVED: 1,
  DEPOSITED: 1,
  CONTRACT_PENDING: 2,
  CONTRACTED: 2,
  SIGNED: 2,
  COMPLETED: 3,
  SUCCESS: 3,
};
const DEAL_STATUS_LABELS: Record<string, string> = {
  OPEN: "Đang mở",
  NEGOTIATING: "Đang đàm phán",
  SOFT_RESERVED: "Giữ chỗ",
  RESERVED: "Đã giữ chỗ",
  DEPOSITED: "Đã đặt cọc",
  CONTRACT_PENDING: "Chờ ký hợp đồng",
  CONTRACTED: "Đã ký hợp đồng",
  SIGNED: "Đã ký hợp đồng",
  COMPLETED: "Hoàn tất",
  SUCCESS: "Thành công",
};

function DealProgress({ deal, href }: { deal: DashboardDeal; href: string }) {
  const step = DEAL_STEP_OF[deal.status] ?? 0;
  const value = deal.finalValue ?? deal.expectedValue;
  return (
    <Link href={href} className="group flex flex-col gap-3 rounded-xl border border-border p-4 transition-colors hover:bg-surface-muted/50">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-sm font-medium group-hover:underline">{deal.property?.title ?? deal.dealCode}</span>
          <span className="font-mono text-[11px] text-foreground-muted">
            {deal.dealCode}
            {value && deal.transactionType ? ` · ${formatPriceWithTransaction(value, deal.transactionType)}` : ""}
          </span>
        </div>
        <span className="shrink-0 rounded-full bg-accent-blue px-2.5 py-0.5 text-[11px] font-semibold text-accent-blue-text">
          {DEAL_STATUS_LABELS[deal.status] ?? deal.status}
        </span>
      </div>
      <ol className="grid grid-cols-4 gap-1.5" aria-label={`Tiến trình: bước ${step + 1}/${DEAL_STEPS.length}`}>
        {DEAL_STEPS.map((label, i) => (
          <li key={label} className="flex flex-col gap-1.5">
            <span className={cn("h-1.5 rounded-full", i <= step ? "bg-primary" : "bg-surface-muted")} />
            <span className={cn("truncate text-[10px]", i <= step ? "font-medium text-foreground" : "text-foreground-muted")}>
              {label}
            </span>
          </li>
        ))}
      </ol>
      {deal.salesUser && (
        <span className="text-xs text-foreground-muted">Sales phụ trách: {deal.salesUser.fullName}</span>
      )}
    </Link>
  );
}

export function CustomerDashboard() {
  const portalPath = usePortalPath();
  const user = useUserStore((s) => s.user);
  const { data: raw, isLoading } = useGetApiDashboardCustomer();
  const data = unwrap<CustomerDashboardData>(raw);
  const firstName = user?.fullName?.trim().split(/\s+/).pop();
  const strong = (n: number) => <strong className="font-semibold text-foreground">{formatNumber(n)}</strong>;

  return (
    <div className="flex flex-col gap-6">
      <DashboardHeader
        eyebrow="Cổng khách hàng"
        title={firstName ? `Xin chào, ${firstName}` : "Xin chào"}
        description="Theo dõi BĐS bạn quan tâm, lịch hẹn và tiến trình giao dịch tại một nơi."
        actions={
          <>
            <Link href="/listings" className={buttonVariants({ variant: "default", size: "sm" })}>
              <Search size={14} />
              Tìm BĐS
            </Link>
            <Link href={portalPath("/my-needs")} className={buttonVariants({ variant: "outline", size: "sm" })}>
              <ClipboardList size={14} />
              Đăng nhu cầu
            </Link>
          </>
        }
      />

      {isLoading || !data ? (
        <KpiSkeleton />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 animate-fade-up-delay-1">
          <StatCard
            label="BĐS đã lưu"
            value={formatNumber(data.kpis.favorites)}
            icon={Heart}
            accent="purple"
            footer={<Link href={portalPath("/favorites")} className="hover:text-foreground">Xem danh sách đã lưu →</Link>}
          />
          <StatCard
            label="Nhu cầu đang mở"
            value={formatNumber(data.kpis.activeNeeds)}
            icon={ClipboardList}
            accent="green"
            footer={data.kpis.activeNeeds > 0 ? "Chúng tôi đang tìm BĐS phù hợp cho bạn" : "Đăng nhu cầu để nhận gợi ý phù hợp"}
          />
          <StatCard
            label="Lịch hẹn sắp tới"
            value={formatNumber(data.kpis.upcomingAppointments)}
            icon={CalendarClock}
            accent="blue"
            footer={
              data.nextAppointment ? (
                <>Gần nhất: <strong className="font-semibold text-foreground">{formatAppointmentTime(data.nextAppointment.scheduledAt)}</strong></>
              ) : "Chưa có lịch hẹn nào"
            }
          />
          <StatCard
            label="Giao dịch đang xử lý"
            value={formatNumber(data.kpis.activeDeals)}
            icon={Handshake}
            accent="yellow"
            footer={<>Yêu cầu tư vấn chờ phản hồi: {strong(data.kpis.consultations.pending)}/{formatNumber(data.kpis.consultations.total)}</>}
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 animate-fade-up-delay-2">
        <ChartCard
          title="Tiến trình giao dịch"
          description="Các giao dịch đang thực hiện của bạn"
          action={<ViewAllLink href={portalPath("/my-deals")} />}
          className="lg:col-span-2"
        >
          {data?.activeDeals.length ? (
            <div className="flex flex-col gap-3">
              {data.activeDeals.map((deal) => (
                <DealProgress key={deal.id} deal={deal} href={portalPath(`/my-deals#deal-${deal.id}`)} />
              ))}
            </div>
          ) : (
            <PanelEmpty
              icon={<Handshake size={18} />}
              title="Chưa có giao dịch đang xử lý"
              description="Khi bạn chốt mua/thuê, tiến trình giao dịch sẽ được cập nhật tại đây."
            />
          )}
        </ChartCard>

        <div className="flex flex-col gap-4">
          <ChartCard title="Người phụ trách của bạn">
            {data?.assignedSales ? (
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-full bg-accent-green text-sm font-semibold text-accent-green-text">
                    {data.assignedSales.fullName.charAt(0).toUpperCase()}
                  </span>
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-medium">{data.assignedSales.fullName}</span>
                    <span className="text-xs text-foreground-muted">Chuyên viên tư vấn</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {data.assignedSales.phone && (
                    <a href={`tel:${data.assignedSales.phone}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                      <Phone size={14} />
                      {data.assignedSales.phone}
                    </a>
                  )}
                  {data.assignedSales.email && (
                    <a href={`mailto:${data.assignedSales.email}`} className={buttonVariants({ variant: "ghost", size: "sm" })}>
                      <Mail size={14} />
                      Email
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <PanelEmpty
                icon={<UserRound size={18} />}
                title="Chưa có người phụ trách"
                description="Gửi yêu cầu tư vấn trên một BĐS để được chuyên viên hỗ trợ."
              />
            )}
          </ChartCard>

          <ChartCard title="Lịch hẹn sắp tới" action={<ViewAllLink href={portalPath("/appointments")} />}>
            {data?.upcomingAppointments.length ? (
              <div className="flex flex-col divide-y divide-border">
                {data.upcomingAppointments.map((a) => (
                  <AppointmentRow
                    key={a.id}
                    appointment={a}
                    href={portalPath(`/appointments/${a.id}`)}
                    subtitle={a.property?.title ?? a.assignedUser?.fullName}
                  />
                ))}
              </div>
            ) : (
              <PanelEmpty icon={<CalendarClock size={18} />} title="Chưa có lịch hẹn" />
            )}
          </ChartCard>
        </div>
      </div>

      <ChartCard
        title="BĐS phù hợp với nhu cầu của bạn"
        description="Gợi ý dựa trên nhu cầu gần nhất bạn đã đăng"
        action={<ViewAllLink href="/listings" label="Tìm thêm" />}
        className="animate-fade-up-delay-2"
      >
        {data?.suggestions.length ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {data.suggestions.map((p) => <PropertyMiniCard key={p.id} property={p} />)}
          </div>
        ) : (
          <PanelEmpty
            icon={<Sparkles size={18} />}
            title={data?.kpis.activeNeeds ? "Chưa có BĐS phù hợp" : "Chưa có nhu cầu nào"}
            description={
              data?.kpis.activeNeeds
                ? "Chúng tôi sẽ gợi ý ngay khi có BĐS phù hợp với nhu cầu của bạn."
                : "Cho chúng tôi biết khu vực, ngân sách và loại BĐS bạn cần để nhận gợi ý."
            }
            action={
              !data?.kpis.activeNeeds && (
                <Link href={portalPath("/my-needs")} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-2")}>
                  Đăng nhu cầu
                </Link>
              )
            }
          />
        )}
      </ChartCard>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard
          title="BĐS đã lưu gần đây"
          action={<ViewAllLink href={portalPath("/favorites")} />}
          className="lg:col-span-2"
        >
          {data?.recentFavorites.length ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {data.recentFavorites.map((p) => <PropertyMiniCard key={p.id} property={p} />)}
            </div>
          ) : (
            <PanelEmpty
              icon={<Heart size={18} />}
              title="Chưa lưu BĐS nào"
              description="Nhấn biểu tượng trái tim trên trang BĐS để lưu lại và theo dõi."
            />
          )}
        </ChartCard>
        <RecentActivity />
      </div>
    </div>
  );
}
