import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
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
    <div className="slick-card flex flex-col justify-between rounded-2xl p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="font-numeric text-[10px] font-semibold tracking-widest text-slate-500 uppercase">
            Multi-Year Trajectory
          </span>
          <h3 className="mt-1 text-base font-semibold tracking-tight text-white">
            Historical M-Score
          </h3>
        </div>

        {/* FY Switcher Pills */}
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-white/[0.04] p-1 ring-1 ring-white/[0.06]">
          {[...trend].reverse().map((pt) => {
            const active = pt.year_offset === selectedYearOffset;
            return (
              <button
                key={pt.short_label}
                type="button"
                onClick={() => onSelectYearOffset(pt.year_offset)}
                className={`font-numeric rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all ${
                  active
                    ? "bg-white text-[#07090E]"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {pt.short_label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={trend} margin={{ top: 14, right: 18, left: -16, bottom: 4 }}>
            <defs>
              <linearGradient id="m8AreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#34d399" stopOpacity={0.22} />
                <stop offset="100%" stopColor="#34d399" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="short_label"
              tick={{ fill: "#94a3b8", fontSize: 11, fontFamily: "JetBrains Mono" }}
              axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
              tickLine={false}
            />
            <YAxis
              domain={[minVal, maxVal]}
              tick={{ fill: "#64748b", fontSize: 11, fontFamily: "JetBrains Mono" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#0c1018",
                borderColor: "rgba(255,255,255,0.12)",
                borderRadius: "12px",
                boxShadow: "0 16px 40px -10px rgba(0, 0, 0, 0.85)",
                fontSize: "12px",
                color: "#f8fafc",
              }}
              itemStyle={{ fontFamily: "JetBrains Mono" }}
              labelStyle={{ color: "#94a3b8", marginBottom: "4px", fontWeight: 600 }}
              formatter={(value: number, name: string) => [
                formatScore(value),
                name === "m_score_8" ? "8-Var M-Score" : "5-Var M-Score",
              ]}
              labelFormatter={(label) => `Fiscal Year ${label}`}
            />
            <ReferenceLine
              y={-1.78}
              stroke="#fb7185"
              strokeDasharray="4 4"
              strokeWidth={1.4}
              label={{
                value: "Red Flag (-1.78)",
                position: "insideTopRight",
                fill: "#fb7185",
                fontSize: 10,
                fontFamily: "JetBrains Mono",
              }}
            />
            <ReferenceLine
              y={-2.22}
              stroke="#fbbf24"
              strokeOpacity={0.55}
              strokeDasharray="3 4"
              strokeWidth={1.1}
            />
            <Area
              type="monotone"
              dataKey="m_score_8"
              stroke="none"
              fill="url(#m8AreaGrad)"
              tooltipType="none"
            />
            <Line
              type="monotone"
              dataKey="m_score_8"
              stroke="#f8fafc"
              strokeWidth={2.5}
              dot={(props) => {
                const { cx, cy, payload } = props;
                if (cx === undefined || cy === undefined) return <g />;
                const isSelected = payload.year_offset === selectedYearOffset;
                const fill =
                  payload.risk_tier === "high"
                    ? "#fb7185"
                    : payload.risk_tier === "watch"
                    ? "#fbbf24"
                    : "#34d399";
                return (
                  <circle
                    key={payload.short_label}
                    cx={cx}
                    cy={cy}
                    r={isSelected ? 6.5 : 4.5}
                    fill={fill}
                    stroke="#07090e"
                    strokeWidth={2.5}
                    className="cursor-pointer"
                    onClick={() => onSelectYearOffset(payload.year_offset)}
                  />
                );
              }}
              activeDot={{ r: 7.5, stroke: "#ffffff", strokeWidth: 2 }}
            />
            <Line
              type="monotone"
              dataKey="m_score_5"
              stroke="#64748b"
              strokeWidth={1.5}
              strokeDasharray="4 4"
              dot={{ r: 2.5, fill: "#64748b" }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3 text-[11px] text-slate-500">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="inline-block h-0.5 w-4 bg-white" />
            8-Var
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 border-t border-dashed border-slate-500" />
            5-Var
          </span>
        </div>
        <span className="font-numeric text-[10px]">
          Click any FY pill to switch breakdown
        </span>
      </div>
    </div>
  );
}
