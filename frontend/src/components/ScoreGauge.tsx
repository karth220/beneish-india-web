import { AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";
import type { BeneishAnalysis } from "../types";
import { formatScore, getRiskClasses } from "../utils/format";

interface ScoreGaugeProps {
  analysis: BeneishAnalysis;
}

const MIN_SCORE = -4.2;
const MAX_SCORE = 0.6;

function scoreToAngle(score: number): number {
  const clamped = Math.max(MIN_SCORE, Math.min(MAX_SCORE, score));
  const ratio = (clamped - MIN_SCORE) / (MAX_SCORE - MIN_SCORE);
  // Semicircle from -180deg (left) to 0deg (right)
  return -180 + ratio * 180;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, startAngle);
  const end = polarToCartesian(cx, cy, r, endAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArcFlag} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

export function ScoreGauge({ analysis }: ScoreGaugeProps) {
  const risk = getRiskClasses(analysis.risk_tier);
  const cx = 160;
  const cy = 152;
  const r = 114;

  const angleWatchStart = scoreToAngle(analysis.threshold_conservative); // -2.22
  const angleDangerStart = scoreToAngle(analysis.threshold_8); // -1.78
  const needleAngle = scoreToAngle(analysis.m_score_8);
  const needleTip = polarToCartesian(cx, cy, r - 18, needleAngle);

  const watchTickOuter = polarToCartesian(cx, cy, r + 10, angleWatchStart);
  const watchTickInner = polarToCartesian(cx, cy, r - 10, angleWatchStart);
  const dangerTickOuter = polarToCartesian(cx, cy, r + 10, angleDangerStart);
  const dangerTickInner = polarToCartesian(cx, cy, r - 10, angleDangerStart);

  const redFlagCount = analysis.components.filter((c) => c.red_flag).length;

  return (
    <div className="surface-card flex flex-col justify-between rounded-2xl p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            Forensic Verdict
          </span>
          <h2 className="mt-0.5 text-lg font-bold text-slate-900">Beneish M-Score Gauge</h2>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${risk.badge}`}
        >
          {analysis.risk_tier === "high" ? (
            <ShieldAlert className="h-3.5 w-3.5" />
          ) : analysis.risk_tier === "watch" ? (
            <AlertTriangle className="h-3.5 w-3.5" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5" />
          )}
          {analysis.risk_tier === "high"
            ? "Red Flag"
            : analysis.risk_tier === "watch"
            ? "Watchlist"
            : "Low Risk"}
        </span>
      </div>

      {/* SVG Semicircular Risk Meter */}
      <div className="my-2 flex flex-col items-center">
        <svg viewBox="0 0 320 182" className="w-full max-w-[320px] overflow-visible">
          {/* Background track */}
          <path
            d={describeArc(cx, cy, r, -180, 0)}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth="22"
            strokeLinecap="round"
          />
          {/* Low Risk Emerald Segment (-4.2 to -2.22) */}
          <path
            d={describeArc(cx, cy, r, -180, angleWatchStart)}
            fill="none"
            stroke="#10b981"
            strokeWidth="16"
            strokeLinecap="butt"
          />
          {/* Watchlist Amber Segment (-2.22 to -1.78) */}
          <path
            d={describeArc(cx, cy, r, angleWatchStart, angleDangerStart)}
            fill="none"
            stroke="#f59e0b"
            strokeWidth="16"
            strokeLinecap="butt"
          />
          {/* High Risk Crimson Segment (-1.78 to +0.6) */}
          <path
            d={describeArc(cx, cy, r, angleDangerStart, 0)}
            fill="none"
            stroke="#e11d48"
            strokeWidth="16"
            strokeLinecap="butt"
          />

          {/* Threshold Ticks */}
          <line
            x1={watchTickInner.x}
            y1={watchTickInner.y}
            x2={watchTickOuter.x}
            y2={watchTickOuter.y}
            stroke="#92400e"
            strokeWidth="2"
          />
          <line
            x1={dangerTickInner.x}
            y1={dangerTickInner.y}
            x2={dangerTickOuter.x}
            y2={dangerTickOuter.y}
            stroke="#9f1239"
            strokeWidth="2.5"
          />

          {/* Threshold Labels */}
          <text x="26" y="168" className="fill-slate-400 text-[10px] font-semibold">
            -4.2
          </text>
          <text
            x={watchTickOuter.x - 16}
            y={watchTickOuter.y - 6}
            className="fill-amber-700 text-[10px] font-bold"
          >
            -2.22
          </text>
          <text
            x={dangerTickOuter.x - 4}
            y={dangerTickOuter.y - 8}
            className="fill-rose-700 text-[10px] font-bold"
          >
            -1.78
          </text>
          <text x="274" y="168" className="fill-slate-400 text-[10px] font-semibold">
            +0.6
          </text>

          {/* Needle */}
          <line
            x1={cx}
            y1={cy}
            x2={needleTip.x}
            y2={needleTip.y}
            stroke="#0f172a"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle cx={cx} cy={cy} r="8" fill="#0f172a" />
          <circle cx={cx} cy={cy} r="3.5" fill="#ffffff" />
        </svg>

        <div className="-mt-3 text-center">
          <div className={`font-numeric text-4xl font-extrabold tracking-tight ${risk.text}`}>
            {formatScore(analysis.m_score_8)}
          </div>
          <p className="mt-1 text-xs font-semibold text-slate-500">
            8-Variable M-Score · Cutoff &gt; -1.78
          </p>
        </div>
      </div>

      {/* Verdict Summary + 5-Variable Comparison */}
      <div className={`mt-3 rounded-xl border p-3.5 ${risk.bg} ${risk.border}`}>
        <div className={`text-sm font-bold ${risk.text}`}>{analysis.risk_label}</div>
        <p className="mt-1 text-xs leading-relaxed text-slate-700">
          {analysis.is_likely_manipulator
            ? `Score exceeds Beneish's -1.78 threshold with ${redFlagCount} of 8 ratios above benchmark. Review receivables, accruals, and footnotes carefully.`
            : analysis.risk_tier === "watch"
            ? `Score sits between -2.22 and -1.78 (${redFlagCount} elevated ratios). Not flagged as a manipulator, but warrants monitoring next FY.`
            : `Score sits safely below -2.22 with strong accounting alignment (${redFlagCount} individual ratio${redFlagCount === 1 ? "" : "s"} slightly above benchmark).`}
        </p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
        <div className="rounded-xl bg-slate-50 p-3">
          <span className="text-[11px] font-semibold text-slate-500">5-Variable M-Score</span>
          <div className="font-numeric mt-0.5 text-lg font-bold text-slate-900">
            {formatScore(analysis.m_score_5)}
          </div>
          <span className="text-[10px] text-slate-400">Ref cutoff &gt; -2.22</span>
        </div>
        <div className="rounded-xl bg-slate-50 p-3">
          <span className="text-[11px] font-semibold text-slate-500">Flagged Ratios</span>
          <div className="font-numeric mt-0.5 text-lg font-bold text-slate-900">
            {redFlagCount} <span className="text-sm font-medium text-slate-400">/ 8</span>
          </div>
          <span className="text-[10px] text-slate-400">
            {analysis.imputed_fields.length > 0
              ? `${analysis.imputed_fields.length} imputed`
              : "All 8 reported"}
          </span>
        </div>
      </div>
    </div>
  );
}
