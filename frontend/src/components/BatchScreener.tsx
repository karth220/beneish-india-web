import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowUpDown,
  ArrowUpRight,
  Download,
  Loader2,
  Play,
  Search,
} from "lucide-react";
import { fetchPresets, runBatchScreen } from "../api";
import type { BatchResponse, BeneishAnalysis, PresetInfo } from "../types";
import {
  downloadResultsCsv,
  downloadResultsJson,
  formatScore,
  getRiskClasses,
} from "../utils/format";

interface BatchScreenerProps {
  onInspectCompany: (symbol: string) => void;
}

type SortKey = "m_score_8" | "m_score_5" | "symbol" | "dsri" | "tata";

export function BatchScreener({ onInspectCompany }: BatchScreenerProps) {
  const [presets, setPresets] = useState<PresetInfo[]>([]);
  const [selectedPreset, setSelectedPreset] = useState<string>("nifty-it");
  const [customTickers, setCustomTickers] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<BatchResponse | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>("m_score_8");
  const [sortDesc, setSortDesc] = useState(true);
  const [filterTier, setFilterTier] = useState<"all" | "high" | "watch" | "low">("all");

  useEffect(() => {
    fetchPresets()
      .then(setPresets)
      .catch(() => setPresets([]));
  }, []);

  async function executePreset(presetId: string) {
    setSelectedPreset(presetId);
    setLoading(true);
    setError(null);
    try {
      const res = await runBatchScreen({ preset: presetId });
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run batch screen.");
    } finally {
      setLoading(false);
    }
  }

  async function executeCustom() {
    const parsed = customTickers
      .split(/[\s,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parsed.length === 0) return;
    setSelectedPreset("");
    setLoading(true);
    setError(null);
    try {
      const res = await runBatchScreen({ symbols: parsed });
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to screen custom tickers.");
    } finally {
      setLoading(false);
    }
  }

  function getCompVal(item: BeneishAnalysis, name: string): number {
    return item.components.find((c) => c.name === name)?.value ?? 0;
  }

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDesc((d) => !d);
    } else {
      setSortKey(key);
      setSortDesc(key !== "symbol");
    }
  }

  const displayedResults = (data?.results ?? [])
    .filter((r) => (filterTier === "all" ? true : r.risk_tier === filterTier))
    .sort((a, b) => {
      let cmp = 0;
      if (sortKey === "symbol") cmp = a.company.symbol.localeCompare(b.company.symbol);
      else if (sortKey === "m_score_8") cmp = a.m_score_8 - b.m_score_8;
      else if (sortKey === "m_score_5") cmp = a.m_score_5 - b.m_score_5;
      else if (sortKey === "dsri") cmp = getCompVal(a, "DSRI") - getCompVal(b, "DSRI");
      else if (sortKey === "tata") cmp = getCompVal(a, "TATA") - getCompVal(b, "TATA");
      return sortDesc ? -cmp : cmp;
    });

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <span className="font-numeric text-[10px] font-semibold tracking-widest text-emerald-400 uppercase">
          Batch Screener
        </span>
        <h1 className="mt-1 text-3xl font-semibold tracking-[-0.03em] text-white">
          Sector &amp; Watchlist Screener
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
          Screen non-financial NIFTY baskets or custom Indian tickers side by side. Click any row
          to inspect its full forensic breakdown.
        </p>
      </div>

      {/* Preset Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {presets.map((preset) => {
          const active = selectedPreset === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              disabled={loading}
              onClick={() => executePreset(preset.id)}
              className={`slick-card slick-card-hover group flex flex-col justify-between rounded-2xl p-5 text-left ${
                active ? "border-emerald-500/40 ring-1 ring-emerald-500/20" : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-white">{preset.label}</span>
                  <span className="inline-flex items-center gap-1 rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium text-slate-300 transition-colors group-hover:bg-white group-hover:text-[#07090E]">
                    <Play className="h-2.5 w-2.5 fill-current" />
                    Run
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                  {preset.description}
                </p>
              </div>
              <div className="mt-3.5 flex flex-wrap gap-1">
                {preset.tickers.slice(0, 5).map((t) => (
                  <span
                    key={t}
                    className="font-numeric rounded bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-slate-400"
                  >
                    {t.replace(".NS", "")}
                  </span>
                ))}
                {preset.tickers.length > 5 && (
                  <span className="font-numeric text-[10px] text-slate-500">
                    +{preset.tickers.length - 5}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Custom Watchlist Input */}
      <div className="slick-card rounded-2xl p-5">
        <label className="font-numeric block text-[10px] font-semibold tracking-widest text-slate-500 uppercase">
          Custom Watchlist (comma or space separated, up to 25 NSE/BSE symbols or names)
        </label>
        <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
          <div className="relative flex flex-1 items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={customTickers}
              onChange={(e) => setCustomTickers(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && executeCustom()}
              placeholder="laurus, suzlon, polycab, reliance, tcs, infy..."
              className="w-full rounded-xl border border-white/[0.09] bg-[#07090E] py-2.5 pr-4 pl-10 text-sm text-white placeholder:text-slate-600 focus:border-white/25 focus:outline-none"
            />
          </div>
          <button
            type="button"
            disabled={loading || !customTickers.trim()}
            onClick={executeCustom}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-[13px] font-semibold text-[#07090E] transition-colors hover:bg-slate-200 disabled:opacity-40"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
            Run Screen
          </button>
        </div>
      </div>

      {loading && (
        <div className="slick-card flex flex-col items-center justify-center rounded-2xl py-16 text-center">
          <Loader2 className="h-7 w-7 animate-spin text-emerald-400" />
          <p className="mt-3 text-sm font-medium text-white">
            Fetching NSE/BSE statements and computing M-Scores…
          </p>
          <p className="mt-1 text-xs text-slate-500">Screening companies concurrently.</p>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-500/25 bg-rose-500/[0.08] p-4 text-sm text-rose-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <div>
            <p className="font-semibold">Screening Error</p>
            <p className="mt-0.5 text-xs text-rose-300/90">{error}</p>
          </div>
        </div>
      )}

      {!loading && data && (
        <div className="space-y-6">
          {/* Summary KPI Row */}
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            {[
              { id: "all" as const, label: "Screened", count: data.summary.total, sub: "Total analyzed", color: "text-white", ring: "border-white/30" },
              { id: "high" as const, label: "Red Flag", count: data.summary.high_risk, sub: "M8 > -1.78", color: "text-rose-400", ring: "border-rose-500/50" },
              { id: "watch" as const, label: "Watchlist", count: data.summary.watchlist, sub: "-2.22 to -1.78", color: "text-amber-400", ring: "border-amber-500/50" },
              { id: "low" as const, label: "Low Risk", count: data.summary.low_risk, sub: "M8 < -2.22", color: "text-emerald-400", ring: "border-emerald-500/50" },
            ].map((kpi) => (
              <button
                key={kpi.id}
                type="button"
                onClick={() => setFilterTier(kpi.id)}
                className={`slick-card rounded-2xl p-4 text-left transition-all ${
                  filterTier === kpi.id ? kpi.ring : ""
                }`}
              >
                <span className="font-numeric text-[10px] font-semibold tracking-widest text-slate-500 uppercase">
                  {kpi.label}
                </span>
                <div className={`font-numeric mt-1 text-2xl font-bold ${kpi.color}`}>
                  {kpi.count}
                </div>
                <span className="font-numeric text-[10px] text-slate-500">{kpi.sub}</span>
              </button>
            ))}
          </div>

          {/* Results Table */}
          <div className="slick-card overflow-hidden rounded-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-6 py-4">
              <h2 className="text-sm font-semibold text-white">
                Ranked Results ({displayedResults.length})
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    downloadResultsCsv(
                      displayedResults,
                      `beneish_screener_${selectedPreset || "custom"}.csv`
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-white/20 hover:text-white"
                >
                  <Download className="h-3.5 w-3.5" />
                  CSV
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadResultsJson(
                      displayedResults,
                      `beneish_screener_${selectedPreset || "custom"}.json`
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-white/20 hover:text-white"
                >
                  <Download className="h-3.5 w-3.5" />
                  JSON
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-white/[0.06] bg-white/[0.02] text-[10px] font-semibold tracking-widest text-slate-500 uppercase">
                    <th className="px-5 py-3">
                      <button
                        type="button"
                        onClick={() => toggleSort("symbol")}
                        className="inline-flex items-center gap-1 hover:text-white"
                      >
                        Company <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-4 py-3 text-center">FY</th>
                    <th className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort("m_score_8")}
                        className="inline-flex items-center gap-1 hover:text-white"
                      >
                        M-Score (8v) <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort("m_score_5")}
                        className="inline-flex items-center gap-1 hover:text-white"
                      >
                        5v <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-3 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort("dsri")}
                        className="inline-flex items-center gap-1 hover:text-white"
                      >
                        DSRI <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-3 py-3 text-right">GMI</th>
                    <th className="px-3 py-3 text-right">AQI</th>
                    <th className="px-3 py-3 text-right">SGI</th>
                    <th className="px-3 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort("tata")}
                        className="inline-flex items-center gap-1 hover:text-white"
                      >
                        TATA <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-5 py-3">Verdict</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {displayedResults.map((item) => {
                    const risk = getRiskClasses(item.risk_tier);
                    const fyShort = item.current_year.fiscal_year.split(" ")[0];
                    return (
                      <tr
                        key={item.company.symbol}
                        onClick={() => onInspectCompany(item.company.symbol)}
                        className="group cursor-pointer transition-colors hover:bg-white/[0.035]"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-1.5">
                            <span className="font-numeric text-xs font-semibold text-white">
                              {item.company.symbol}
                            </span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-slate-600 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-400" />
                          </div>
                          <div className="text-xs text-slate-500">{item.company.name}</div>
                        </td>
                        <td className="font-numeric px-4 py-3.5 text-center text-xs text-slate-400">
                          {fyShort}
                        </td>
                        <td className={`font-numeric px-4 py-3.5 text-right text-sm font-bold ${risk.text}`}>
                          {formatScore(item.m_score_8)}
                        </td>
                        <td className="font-numeric px-4 py-3.5 text-right text-xs text-slate-400">
                          {formatScore(item.m_score_5)}
                        </td>
                        <td className="font-numeric px-3 py-3.5 text-right text-xs text-slate-300">
                          {getCompVal(item, "DSRI").toFixed(2)}
                        </td>
                        <td className="font-numeric px-3 py-3.5 text-right text-xs text-slate-300">
                          {getCompVal(item, "GMI").toFixed(2)}
                        </td>
                        <td className="font-numeric px-3 py-3.5 text-right text-xs text-slate-300">
                          {getCompVal(item, "AQI").toFixed(2)}
                        </td>
                        <td className="font-numeric px-3 py-3.5 text-right text-xs text-slate-300">
                          {getCompVal(item, "SGI").toFixed(2)}
                        </td>
                        <td className="font-numeric px-3 py-3.5 text-right text-xs text-slate-300">
                          {getCompVal(item, "TATA").toFixed(3)}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${risk.badge}`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${risk.dot}`} />
                            {item.risk_tier === "high"
                              ? "Red Flag"
                              : item.risk_tier === "watch"
                              ? "Watchlist"
                              : "Low Risk"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {data.errors.length > 0 && (
            <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.07] p-4 text-xs text-amber-200">
              <p className="font-semibold">Skipped Symbols ({data.errors.length})</p>
              <ul className="mt-1.5 space-y-1 text-amber-300/85">
                {data.errors.map((e) => (
                  <li key={e.symbol}>
                    <strong className="font-numeric">{e.symbol}:</strong> {e.error}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
