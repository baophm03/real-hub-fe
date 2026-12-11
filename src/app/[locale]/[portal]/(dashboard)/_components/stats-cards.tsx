import { ArrowDownRight, ArrowUpRight, Building2, CircleUser, Handshake, Users, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import type { DashboardSummary } from "@/lib/api/types/dashboard";
import { cn } from "@/lib/utils";
import { formatNumber } from "./constants";
import type { ChartPoint, ChartsData } from "./types";

export type Accent = "green" | "blue" | "yellow" | "purple";

const accentTile: Record<Accent, string> = {
  green: "bg-accent-green text-accent-green-text",
  blue: "bg-accent-blue text-accent-blue-text",
  yellow: "bg-accent-yellow text-accent-yellow-text",
  purple: "bg-accent-purple text-accent-purple-text",
};

const accentText: Record<Accent, string> = {
  green: "text-accent-green-text",
  blue: "text-accent-blue-text",
  yellow: "text-accent-yellow-text",
  purple: "text-accent-purple-text",
};

const sum = (points?: ChartPoint[]) => (points ?? []).reduce((s, p) => s + p.value, 0);
const valueOf = (points: ChartPoint[] | undefined, label: string) => points?.find((p) => p.label === label)?.value ?? 0;

/** % thay đổi tháng hiện tại so với tháng trước, dựa trên chuỗi xu hướng 6 tháng. */
function monthDelta(points?: ChartPoint[]) {
  if (!points || points.length < 2) return null;
  const cur = points[points.length - 1].value;
  const prev = points[points.length - 2];
  if (prev.value === 0) return null;
  return { pct: Math.round(((cur - prev.value) / prev.value) * 100), prevLabel: prev.label };
}

export function Ring({ percent, accent }: { percent: number; accent: Accent }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <div className={cn("relative size-14 shrink-0", accentText[accent])}>
      <svg viewBox="0 0 56 56" className="size-full -rotate-90">
        <circle cx="28" cy="28" r={r} fill="none" stroke="currentColor" strokeOpacity={0.12} strokeWidth={5} />
        <circle
          cx="28"
          cy="28"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={5}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.min(Math.max(percent, 0), 100) / 100)}
          className="transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[11px] font-semibold tabular-nums text-foreground">
        {percent}%
      </span>
    </div>
  );
}

export function Sparkline({ data, accent }: { data: ChartPoint[]; accent: Accent }) {
  const color = `var(--accent-${accent}-text)`;
  return (
    <div className="h-12 w-28 shrink-0">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 4, right: 2, left: 2, bottom: 2 }}>
          <defs>
            <linearGradient id={`spark-${accent}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.25} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2} fill={`url(#spark-${accent})`} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  accent: Accent;
  visual?: ReactNode;
  delta?: ReturnType<typeof monthDelta>;
  footer?: ReactNode;
}

export function StatCard({ label, value, icon: Icon, accent, visual, delta, footer }: StatCardProps) {
  const up = (delta?.pct ?? 0) >= 0;
  return (
    <div className="group flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5 shadow-[0_1px_2px_rgba(26,26,26,0.03)] transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-16px_rgba(9,41,9,0.14)]">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", accentTile[accent])}>
          <Icon size={18} />
        </span>
        <span className="truncate text-sm font-medium text-foreground-muted">{label}</span>
      </div>

      <div className="flex h-14 items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="text-[2rem] leading-none font-semibold tracking-tight tabular-nums">{value}</span>
          {delta && (
            <span
              title={`So với ${delta.prevLabel}`}
              className={cn(
                "inline-flex shrink-0 items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums",
                up ? "bg-accent-green text-accent-green-text" : "bg-accent-red text-accent-red-text",
              )}
            >
              {up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
              {Math.abs(delta.pct)}%
            </span>
          )}
        </div>
        {visual}
      </div>

      {footer && (
        <p className="truncate border-t border-border pt-3 text-xs text-foreground-muted">{footer}</p>
      )}
    </div>
  );
}

interface StatsCardsProps {
  summary?: DashboardSummary["data"];
  charts?: ChartsData;
}

export function StatsCards({ summary, charts }: StatsCardsProps) {
  const propsTotal = sum(charts?.propertiesByVerification);
  const verified = valueOf(charts?.propertiesByVerification, "VERIFIED");
  const leadsTotal = sum(charts?.leadsByStatus);
  const converted = valueOf(charts?.leadsByStatus, "CONVERTED");
  const leadsTrend = charts?.leadsTrend ?? [];
  const dealsTrend = charts?.dealsTrend ?? [];
  const pct = (part: number, total: number) => (total ? Math.round((part / total) * 100) : 0);

  const fmt = (n?: number) => (summary && n != null ? formatNumber(n) : "—");
  const strong = (n: number) => <strong className="font-semibold text-foreground">{formatNumber(n)}</strong>;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 animate-fade-up-delay-1">
      <StatCard
        label="Tổng bất động sản"
        value={fmt(summary?.properties)}
        icon={Building2}
        accent="green"
        visual={propsTotal > 0 && <Ring percent={pct(verified, propsTotal)} accent="green" />}
        footer={propsTotal > 0 && <>{strong(verified)} đã duyệt · {strong(propsTotal - verified)} chưa duyệt</>}
      />
      <StatCard
        label="Khách hàng"
        value={fmt(summary?.customers)}
        icon={Users}
        accent="blue"
        visual={leadsTotal > 0 && <Ring percent={pct(converted, leadsTotal)} accent="blue" />}
        footer={leadsTotal > 0 && <>Tỉ lệ chuyển đổi: {strong(converted)}/{formatNumber(leadsTotal)} nguồn KH</>}
      />
      <StatCard
        label="Nguồn khách hàng"
        value={fmt(summary?.leads)}
        icon={CircleUser}
        accent="purple"
        delta={monthDelta(leadsTrend)}
        visual={leadsTrend.length > 1 && <Sparkline data={leadsTrend} accent="purple" />}
        footer={leadsTrend.length > 0 && <>Mới trong 6 tháng: {strong(sum(leadsTrend))}</>}
      />
      <StatCard
        label="Giao dịch tháng này"
        value={fmt(summary?.dealsThisMonth)}
        icon={Handshake}
        accent="yellow"
        delta={monthDelta(dealsTrend)}
        visual={dealsTrend.length > 1 && <Sparkline data={dealsTrend} accent="yellow" />}
        footer={dealsTrend.length > 0 && <>Tổng 6 tháng: {strong(sum(dealsTrend))} giao dịch</>}
      />
    </div>
  );
}
