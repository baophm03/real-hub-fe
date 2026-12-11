import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { tooltipStyle } from "./constants";
import type { ChartPoint } from "./types";

export interface TrendSeries {
  key: string;
  label: string;
  color: string;
  data: ChartPoint[];
}

interface TrendChartProps {
  series: TrendSeries[];
  height?: number;
}

/** Biểu đồ vùng theo tháng, hỗ trợ nhiều chuỗi dữ liệu trên cùng trục. */
export function TrendChart({ series, height = 260 }: TrendChartProps) {
  const base = series[0]?.data ?? [];
  if (base.length === 0) {
    return <div className="flex items-center justify-center text-sm text-foreground-muted" style={{ height }}>Chưa có dữ liệu</div>;
  }
  const data = base.map((p, i) => ({
    label: p.label,
    ...Object.fromEntries(series.map((s) => [s.key, s.data[i]?.value ?? 0])),
  }));

  return (
    <div className="flex flex-col gap-4">
      {series.length > 1 && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          {series.map((s) => (
            <span key={s.key} className="inline-flex items-center gap-2 text-xs text-foreground-muted">
              <span className="size-2.5 rounded-full" style={{ backgroundColor: s.color }} />
              {s.label}
              <span className="font-semibold tabular-nums text-foreground">
                {s.data.reduce((sum, p) => sum + p.value, 0)}
              </span>
            </span>
          ))}
        </div>
      )}
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            {series.map((s) => (
              <linearGradient key={s.key} id={`grad-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={s.color} stopOpacity={0.22} />
                <stop offset="95%" stopColor={s.color} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="var(--foreground-muted)" tickLine={false} axisLine={false} />
          <YAxis tick={{ fontSize: 11 }} stroke="var(--foreground-muted)" allowDecimals={false} tickLine={false} axisLine={false} />
          <Tooltip contentStyle={tooltipStyle} />
          {series.map((s) => (
            <Area
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stroke={s.color}
              strokeWidth={2}
              fill={`url(#grad-${s.key})`}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
