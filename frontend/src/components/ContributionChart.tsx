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
import { BarChart3 } from "lucide-react";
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
      value: c.value,
      coefficient: c.coefficient,
    }))
    .sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));

  const netDelta = analysis.m_score_8 - analysis.neutral_baseline_8;

  return (
    <div className="surface-card flex flex-col justify-between rounded-2xl p-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            <BarChart3 className="h-3.5 w-3.5 text-emerald-600" />
            <span>Score Attribution</span>
          </div>
          <h3 className="mt-0.5 text-lg font-bold text-slate-900">
            Factor Impact vs. Steady-State (-2.48)
          </h3>
        </div>
        <div className="rounded-xl bg-slate-50 px-3 py-1.5 text-right ring-1 ring-slate-200/70">
          <div className="text-[10px] font-semibold text-slate-400 uppercase">Net Delta</div>
          <div
            className={`font-numeric text-sm font-bold ${
              netDelta > 0 ? "text-rose-700" : "text-emerald-700"
            }`}
          >
            {formatScore(netDelta)}
          </div>
        </div>
      </div>

      <p className="mt-1 text-xs text-slate-500">
        Shows how each variable shifts the M-Score relative to a neutral steady-state firm (all ratios = 1.0, TATA = 0).{" "}
        <span className="font-semibold text-rose-700">Red bars</span> raise manipulation risk;{" "}
        <span className="font-semibold text-emerald-700">green bars</span> lower it.
      </p>

      <div className="mt-4 h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 20, left: 6, bottom: 4 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
            <XAxis
              type="number"
              tick={{ fill: "#64748b", fontSize: 11 }}
              axisLine={{ stroke: "#cbd5e1" }}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={48}
              tick={{ fill: "#0f172a", fontSize: 12, fontWeight: 700 }}
              axisLine={false}
              tickLine={false}
            />
            <ReferenceLine x={0} stroke="#475569" strokeWidth={1.25} />
            <Tooltip
              cursor={{ fill: "#f8fafc" }}
              contentStyle={{
                backgroundColor: "#ffffff",
                borderColor: "#e2e8f0",
                borderRadius: "12px",
                boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.12)",
                fontSize: "12px",
              }}
              formatter={(value: number) => [formatScore(value), "Impact on M-Score"]}
              labelFormatter={(_label, payload) => {
                const item = payload?.[0]?.payload;
                return item ? `${item.name} — ${item.fullName}` : "";
              }}
            />
            <Bar dataKey="impact" radius={[4, 4, 4, 4]} barSize={16}>
              {data.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={entry.impact > 0 ? "#e11d48" : "#059669"}
                  fillOpacity={0.9}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
        <span className="font-numeric">
          -2.480 (Baseline) {netDelta >= 0 ? "+" : "−"} {Math.abs(netDelta).toFixed(3)} ={" "}
          <strong className="text-slate-900">{formatScore(analysis.m_score_8)}</strong>
        </span>
      </div>
    </div>
  );
}
