import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { TrendingUp } from "lucide-react";
import type { TrendPoint } from "../types";
import { formatScore } from "../utils/format";

interface TrendChartProps {
  trend: TrendPoint[];
  selectedYearOffset: number;
  onSelectYearOffset: (offset: number) => void;
}

export function TrendChart({
  trend,
  selectedYearOffset,
  onSelectYearOffset,
}: TrendChartProps) {
  const scores = trend.flatMap((t) => [t.m_score_8, t.m_score_5, -1.78, -2.22]);
  const minVal = Math.floor(Math.min(...scores) - 0.5);
  const maxVal = Math.ceil(Math.max(...scores) + 0.5);

  return (
    <div className="surface-card flex flex-col justify-between rounded-2xl p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
            <span>Multi-Year Trajectory</span>
          </div>
          <h3 className="mt-0.5 text-lg font-bold text-slate-900">
            Historical M-Score Trend
          </h3>
        </div>

        {/* Interactive FY Selector Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {[...trend].reverse().map((pt) => {
            const active = pt.year_offset === selectedYearOffset;
            return (
              <button
                key={pt.short_label}
                type="button"
                onClick={() => onSelectYearOffset(pt.year_offset)}
                className={`font-numeric rounded-lg px-2.5 py-1 text-xs font-bold transition-all ${
                  active
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {pt.short_label}
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-1 text-xs text-slate-500">
        Select any fiscal year pill above to inspect that year&apos;s full forensic ratio breakdown.
      </p>

      <div className="mt-4 h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={trend} margin={{ top: 14, right: 20, left: -12, bottom: 6 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="short_label"
              tick={{ fill: "#475569", fontSize: 12, fontWeight: 600 }}
              axisLine={{ stroke: "#cbd5e1" }}
              tickLine={false}
            />
            <YAxis
              domain={[minVal, maxVal]}
              tick={{ fill: "#64748b", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#ffffff",
                borderColor: "#e2e8f0",
                borderRadius: "12px",
                boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.12)",
                fontSize: "12px",
              }}
              formatter={(value: number, name: string) => [
                formatScore(value),
                name === "m_score_8" ? "8-Variable M-Score" : "5-Variable M-Score",
              ]}
              labelFormatter={(label) => `Fiscal Year ${label}`}
            />
            <ReferenceLine
              y={-1.78}
              stroke="#e11d48"
              strokeDasharray="5 4"
              strokeWidth={1.75}
              label={{
                value: "Red Flag (-1.78)",
                position: "insideTopRight",
                fill: "#be123c",
                fontSize: 10,
                fontWeight: 700,
              }}
            />
            <ReferenceLine
              y={-2.22}
              stroke="#d97706"
              strokeDasharray="3 4"
              strokeWidth={1.25}
              label={{
                value: "Watch (-2.22)",
                position: "insideBottomRight",
                fill: "#b45309",
                fontSize: 10,
                fontWeight: 600,
              }}
            />
            <Line
              type="monotone"
              dataKey="m_score_8"
              stroke="#0f172a"
              strokeWidth={3}
              dot={(props) => {
                const { cx, cy, payload } = props;
                if (cx === undefined || cy === undefined) return <g />;
                const isSelected = payload.year_offset === selectedYearOffset;
                const fill =
                  payload.risk_tier === "high"
                    ? "#e11d48"
                    : payload.risk_tier === "watch"
                    ? "#d97706"
                    : "#059669";
                return (
                  <circle
                    key={payload.short_label}
                    cx={cx}
                    cy={cy}
                    r={isSelected ? 7 : 5}
                    fill={fill}
                    stroke="#ffffff"
                    strokeWidth={2.5}
                    className="cursor-pointer"
                    onClick={() => onSelectYearOffset(payload.year_offset)}
                  />
                );
              }}
              activeDot={{ r: 8, stroke: "#0f172a", strokeWidth: 2 }}
            />
            <Line
              type="monotone"
              dataKey="m_score_5"
              stroke="#94a3b8"
              strokeWidth={1.75}
              strokeDasharray="4 4"
              dot={{ r: 3, fill: "#94a3b8" }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 font-semibold text-slate-700">
            <span className="inline-block h-0.5 w-4 bg-slate-900" />
            8-Var M-Score
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-slate-400" />
            5-Var M-Score
          </span>
        </div>
        <span>{trend.length} fiscal year comparison{trend.length === 1 ? "" : "s"} available</span>
      </div>
    </div>
  );
}
