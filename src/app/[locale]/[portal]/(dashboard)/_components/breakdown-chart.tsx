import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { CHART_COLORS, STATUS_COLORS, formatNumber, tooltipStyle } from "./constants";
import type { ChartPoint } from "./types";

interface BreakdownChartProps {
  data: ChartPoint[];
  labels: Record<string, string>;
}

/** Donut có tổng ở giữa + chú thích kèm số lượng và tỉ lệ. */
export function BreakdownChart({ data, labels }: BreakdownChartProps) {
  if (!data || data.length === 0) {
    return <div className="flex h-[220px] items-center justify-center text-sm text-foreground-muted">Chưa có dữ liệu</div>;
  }
  const total = data.reduce((s, d) => s + d.value, 0);
  const chartData = data.map((d, i) => ({
    name: labels[d.label] ?? d.label,
    value: d.value,
    color: STATUS_COLORS[d.label] ?? CHART_COLORS[i % CHART_COLORS.length],
    pct: total ? Math.round((d.value / total) * 100) : 0,
  }));

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative size-[180px] shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              innerRadius={64}
              outerRadius={88}
              paddingAngle={chartData.length > 1 ? 2 : 0}
              stroke="none"
            >
              {chartData.map((d) => (
                <Cell key={d.name} fill={d.color} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold tracking-tight tabular-nums">{formatNumber(total)}</span>
          <span className="text-[11px] text-foreground-muted">Tổng</span>
        </div>
      </div>

      <ul className="flex w-full flex-col gap-3">
        {chartData.map((d) => (
          <li key={d.name} className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2 text-xs">
              <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: d.color }} />
              <span className="flex-1 truncate text-foreground-muted">{d.name}</span>
              <span className="font-semibold tabular-nums text-foreground">{formatNumber(d.value)}</span>
              <span className="w-9 text-right tabular-nums text-foreground-muted">{d.pct}%</span>
            </div>
            <div className="h-1 overflow-hidden rounded-full bg-surface-muted">
              <div className="h-full rounded-full" style={{ width: `${d.pct}%`, backgroundColor: d.color }} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
