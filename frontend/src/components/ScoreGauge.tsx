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
  const cy = 148;
  const r = 112;

  const angleWatchStart = scoreToAngle(analysis.threshold_conservative);
  const angleDangerStart = scoreToAngle(analysis.threshold_8);
  const needleAngle = scoreToAngle(analysis.m_score_8);
  const needleTip = polarToCartesian(cx, cy, r - 16, needleAngle);

  const watchTickOuter = polarToCartesian(cx, cy, r + 9, angleWatchStart);
  const watchTickInner = polarToCartesian(cx, cy, r - 9, angleWatchStart);
  const dangerTickOuter = polarToCartesian(cx, cy, r + 9, angleDangerStart);
  const dangerTickInner = polarToCartesian(cx, cy, r - 9, angleDangerStart);

  const redFlagCount = analysis.components.filter((c) => c.red_flag).length;

  return (
    <div className="slick-card flex h-full flex-col justify-between rounded-2xl p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="font-numeric text-[10px] font-semibold tracking-widest text-slate-500 uppercase">
            M-Score Verdict
          </span>
          <h2 className="mt-1 text-base font-semibold tracking-tight text-white">
            Manipulation Risk Meter
          </h2>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${risk.badge}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${risk.dot}`} />
          {analysis.risk_tier === "high"
            ? "Red Flag"
            : analysis.risk_tier === "watch"
            ? "Watchlist"
            : "Low Risk"}
        </span>
      </div>

      {/* Glowing Precision SVG Semicircular Gauge */}
      <div className="my-3 flex flex-col items-center">
        <svg viewBox="0 0 320 176" className="w-full max-w-[310px] overflow-visible">
          <defs>
            <filter id="needleGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle dark track */}
          <path
            d={describeArc(cx, cy, r, -180, 0)}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="16"
            strokeLinecap="round"
          />

          {/* Emerald Safe Arc */}
          <path
            d={describeArc(cx, cy, r, -180, angleWatchStart)}
            fill="none"
            stroke="#10b981"
            strokeOpacity="0.82"
            strokeWidth="10"
            strokeLinecap="butt"
          />
          {/* Amber Watchlist Arc */}
          <path
            d={describeArc(cx, cy, r, angleWatchStart, angleDangerStart)}
            fill="none"
            stroke="#f59e0b"
            strokeOpacity="0.88"
            strokeWidth="10"
            strokeLinecap="butt"
          />
          {/* Rose Red-Flag Arc */}
          <path
            d={describeArc(cx, cy, r, angleDangerStart, 0)}
            fill="none"
            stroke="#f43f5e"
            strokeOpacity="0.9"
            strokeWidth="10"
            strokeLinecap="butt"
          />

          {/* Threshold Ticks */}
          <line
            x1={watchTickInner.x}
            y1={watchTickInner.y}
            x2={watchTickOuter.x}
            y2={watchTickOuter.y}
            stroke="#fbbf24"
            strokeWidth="1.75"
          />
          <line
            x1={dangerTickInner.x}
            y1={dangerTickInner.y}
            x2={dangerTickOuter.x}
            y2={dangerTickOuter.y}
            stroke="#fb7185"
            strokeWidth="2"
          />

          {/* Threshold Labels */}
          <text x="26" y="164" className="fill-slate-500 font-mono text-[10px]">
            -4.2
          </text>
          <text
            x={watchTickOuter.x - 18}
            y={watchTickOuter.y - 7}
            className="fill-amber-400/90 font-mono text-[10px] font-semibold"
          >
            -2.22
          </text>
          <text
            x={dangerTickOuter.x - 4}
            y={dangerTickOuter.y - 8}
            className="fill-rose-400 font-mono text-[10px] font-semibold"
          >
            -1.78
          </text>
          <text x="272" y="164" className="fill-slate-500 font-mono text-[10px]">
            +0.6
          </text>

          {/* Razor White Needle */}
          <line
            x1={cx}
            y1={cy}
            x2={needleTip.x}
            y2={needleTip.y}
            stroke="#ffffff"
            strokeWidth="2.75"
            strokeLinecap="round"
            filter="url(#needleGlow)"
          />
          <circle cx={cx} cy={cy} r="7" fill="#ffffff" />
          <circle cx={cx} cy={cy} r="3" fill="#07090e" />
        </svg>

        <div className="-mt-2 text-center">
          <div className={`font-numeric text-4xl font-bold tracking-tight ${risk.text}`}>
            {formatScore(analysis.m_score_8)}
          </div>
          <p className="mt-1 text-[11px] font-medium text-slate-500">
            8-Variable M-Score · Threshold &gt; -1.78
          </p>
        </div>
      </div>

      {/* Verdict Note */}
      <div className={`mt-2 rounded-xl border p-3.5 ${risk.bg} ${risk.border}`}>
        <div className={`text-xs font-semibold ${risk.text}`}>{analysis.risk_label}</div>
        <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
          {analysis.is_likely_manipulator
            ? `Exceeds Beneish's -1.78 cutoff with ${redFlagCount} of 8 ratios above benchmark. Inspect receivables, accruals, and cash conversion.`
            : analysis.risk_tier === "watch"
            ? `Between -2.22 and -1.78 (${redFlagCount} elevated ratios). Below primary red-flag cutoff, worth monitoring next FY.`
            : `Safely below -2.22 with strong accounting alignment (${redFlagCount} individual ratio${redFlagCount === 1 ? "" : "s"} slightly above mean).`}
        </p>
      </div>

      {/* Sub-Metrics Strip */}
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <div className="slick-well rounded-xl p-3">
          <span className="text-[10px] font-medium tracking-wide text-slate-500 uppercase">
            5-Var Model
          </span>
          <div className="font-numeric mt-1 text-lg font-semibold text-white">
            {formatScore(analysis.m_score_5)}
          </div>
          <span className="font-numeric text-[10px] text-slate-500">cutoff &gt; -2.22</span>
        </div>
        <div className="slick-well rounded-xl p-3">
          <span className="text-[10px] font-medium tracking-wide text-slate-500 uppercase">
            Flagged Signals
          </span>
          <div className="font-numeric mt-1 text-lg font-semibold text-white">
            {redFlagCount}
            <span className="text-sm font-normal text-slate-500"> / 8</span>
          </div>
          <span className="text-[10px] text-slate-500">
            {analysis.imputed_fields.length > 0
              ? `${analysis.imputed_fields.length} imputed`
              : "all 8 reported"}
          </span>
        </div>
      </div>
    </div>
  );
}
