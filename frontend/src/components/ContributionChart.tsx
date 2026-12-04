import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { BeneishAnalysis } from "../types";
import { formatScore } from "../utils/format";

interface ContributionChartProps {
  analysis: BeneishAnalysis;
}

export function ContributionChart({ analysis }: ContributionChartProps) {
  const data = [...analysis.components]
    .map((c) => ({
      name: c.name,
      fullName: c.full_name,
      impact: Number(c.impact_vs_neutral.toFixed(4)),
    }))
    .sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));

  const netDelta = analysis.m_score_8 - analysis.neutral_baseline_8;

  return (
    <div className="slick-card flex flex-col justify-between rounded-2xl p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span className="font-numeric text-[10px] font-semibold tracking-widest text-slate-500 uppercase">
            Score Attribution
          </span>
          <h3 className="mt-1 text-base font-semibold tracking-tight text-white">
            Factor Impact vs. Neutral Baseline (-2.48)
          </h3>
        </div>
        <div className="slick-well rounded-xl px-3 py-1.5 text-right">
          <div className="font-numeric text-[9px] font-semibold tracking-wider text-slate-500 uppercase">
            Net Shift
          </div>
          <div
            className={`font-numeric text-sm font-bold ${
              netDelta > 0 ? "text-rose-400" : "text-emerald-400"
            }`}
          >
            {formatScore(netDelta)}
          </div>
        </div>
      </div>

      <div className="mt-4 h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 18, left: 4, bottom: 4 }}
          >
            <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" horizontal={false} />
            <XAxis
              type="number"
              tick={{ fill: "#64748b", fontSize: 11, fontFamily: "JetBrains Mono" }}
              axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={46}
              tick={{ fill: "#e2e8f0", fontSize: 11, fontWeight: 600, fontFamily: "JetBrains Mono" }}
              axisLine={false}
              tickLine={false}
            />
            <ReferenceLine x={0} stroke="rgba(255,255,255,0.22)" strokeWidth={1} />
            <Tooltip
              cursor={{ fill: "rgba(255,255,255,0.03)" }}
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
              formatter={(value: number) => [formatScore(value), "Impact on M-Score"]}
              labelFormatter={(_label, payload) => {
                const item = payload?.[0]?.payload;
                return item ? `${item.name} — ${item.fullName}` : "";
              }}
            />
            <Bar dataKey="impact" radius={[4, 4, 4, 4]} barSize={14}>
              {data.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={entry.impact > 0 ? "#fb7185" : "#34d399"}
                  fillOpacity={0.88}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3 text-[11px] text-slate-500">
        <span className="font-numeric">
          -2.480 {netDelta >= 0 ? "+" : "−"} {Math.abs(netDelta).toFixed(3)} ={" "}
          <strong className="text-white">{formatScore(analysis.m_score_8)}</strong>
        </span>
        <span className="text-[10px]">
          <span className="text-rose-400">Red</span> raises risk ·{" "}
          <span className="text-emerald-400">Green</span> lowers risk
        </span>
      </div>
    </div>
  );
}
