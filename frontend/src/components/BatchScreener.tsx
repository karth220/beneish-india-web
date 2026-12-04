import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowUpDown,
  ArrowUpRight,
  Download,
  Layers,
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
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-emerald-700 uppercase">
            <Layers className="h-3.5 w-3.5" />
            <span>Multi-Company Forensic Screener</span>
          </div>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
            Indian Sector &amp; Watchlist Screener
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Screen curated non-financial NIFTY sector baskets or enter your own NSE/BSE watchlist
            to rank companies by earnings manipulation risk. Click any row for a full forensic deep dive.
          </p>
        </div>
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
              className={`surface-card group flex flex-col justify-between rounded-2xl p-5 text-left transition-all hover:-translate-y-0.5 hover:border-emerald-300 ${
                active ? "border-emerald-600 ring-2 ring-emerald-600/15" : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900 group-hover:text-emerald-800">
                    {preset.label}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 group-hover:bg-emerald-50 group-hover:text-emerald-800">
                    <Play className="h-2.5 w-2.5 fill-current" />
                    Run
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                  {preset.description}
                </p>
              </div>
              <div className="mt-3 flex flex-wrap gap-1">
                {preset.tickers.slice(0, 5).map((t) => (
                  <span
                    key={t}
                    className="font-numeric rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600"
                  >
                    {t.replace(".NS", "")}
                  </span>
                ))}
                {preset.tickers.length > 5 && (
                  <span className="text-[10px] font-semibold text-slate-400">
                    +{preset.tickers.length - 5} more
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Custom Watchlist Input */}
      <div className="surface-card rounded-2xl p-5">
        <label className="block text-xs font-bold tracking-wider text-slate-500 uppercase">
          Or Screen Custom NSE / BSE Tickers (comma or space separated, up to 25)
        </label>
        <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
          <div className="relative flex flex-1 items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={customTickers}
              onChange={(e) => setCustomTickers(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && executeCustom()}
              placeholder="e.g. RELIANCE, TCS, INFY, TITAN, ASIANPAINT, 500325"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="button"
            disabled={loading || !customTickers.trim()}
            onClick={executeCustom}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            Screen Custom List
          </button>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="surface-card flex flex-col items-center justify-center rounded-2xl py-16 text-center">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-700" />
          <p className="mt-3 text-sm font-semibold text-slate-800">
            Fetching live NSE/BSE annual statements and computing Beneish M-Scores…
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Analyzing multiple companies concurrently. First run typically takes 4–10 seconds.
          </p>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-bold">Screening Error</p>
            <p className="mt-0.5 text-xs">{error}</p>
          </div>
        </div>
      )}

      {/* Screening Results */}
      {!loading && data && (
        <div className="space-y-6">
          {/* Summary KPI Row */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <button
              type="button"
              onClick={() => setFilterTier("all")}
              className={`surface-card rounded-2xl p-4 text-left transition-all ${
                filterTier === "all" ? "ring-2 ring-slate-900" : ""
              }`}
            >
              <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                Screened
              </span>
              <div className="font-numeric mt-1 text-2xl font-extrabold text-slate-900">
                {data.summary.total}
              </div>
              <span className="text-[11px] text-slate-500">Companies analyzed</span>
            </button>

            <button
              type="button"
              onClick={() => setFilterTier("high")}
              className={`surface-card rounded-2xl p-4 text-left transition-all ${
                filterTier === "high" ? "ring-2 ring-rose-600" : ""
              }`}
            >
              <span className="text-[11px] font-bold tracking-wider text-rose-600 uppercase">
                Red Flag (&gt; -1.78)
              </span>
              <div className="font-numeric mt-1 text-2xl font-extrabold text-rose-700">
                {data.summary.high_risk}
              </div>
              <span className="text-[11px] text-slate-500">Likely manipulators</span>
            </button>

            <button
              type="button"
              onClick={() => setFilterTier("watch")}
              className={`surface-card rounded-2xl p-4 text-left transition-all ${
                filterTier === "watch" ? "ring-2 ring-amber-500" : ""
              }`}
            >
              <span className="text-[11px] font-bold tracking-wider text-amber-700 uppercase">
                Watchlist
              </span>
              <div className="font-numeric mt-1 text-2xl font-extrabold text-amber-700">
                {data.summary.watchlist}
              </div>
              <span className="text-[11px] text-slate-500">-2.22 to -1.78</span>
            </button>

            <button
              type="button"
              onClick={() => setFilterTier("low")}
              className={`surface-card rounded-2xl p-4 text-left transition-all ${
                filterTier === "low" ? "ring-2 ring-emerald-600" : ""
              }`}
            >
              <span className="text-[11px] font-bold tracking-wider text-emerald-700 uppercase">
                Low Risk (&lt; -2.22)
              </span>
              <div className="font-numeric mt-1 text-2xl font-extrabold text-emerald-700">
                {data.summary.low_risk}
              </div>
              <span className="text-[11px] text-slate-500">Clean accounting signals</span>
            </button>
          </div>

          {/* Results Table */}
          <div className="surface-card overflow-hidden rounded-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
              <h2 className="text-base font-bold text-slate-900">
                Ranked Screening Results ({displayedResults.length})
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
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export CSV
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadResultsJson(
                      displayedResults,
                      `beneish_screener_${selectedPreset || "custom"}.json`
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  JSON
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                    <th className="px-5 py-3">
                      <button
                        type="button"
                        onClick={() => toggleSort("symbol")}
                        className="inline-flex items-center gap-1 hover:text-slate-900"
                      >
                        Company
                        <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-4 py-3 text-center">FY</th>
                    <th className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort("m_score_8")}
                        className="inline-flex items-center gap-1 hover:text-slate-900"
                      >
                        M-Score (8v)
                        <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort("m_score_5")}
                        className="inline-flex items-center gap-1 hover:text-slate-900"
                      >
                        M-Score (5v)
                        <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-3 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort("dsri")}
                        className="inline-flex items-center gap-1 hover:text-slate-900"
                      >
                        DSRI
                        <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-3 py-3 text-right">GMI</th>
                    <th className="px-3 py-3 text-right">AQI</th>
                    <th className="px-3 py-3 text-right">SGI</th>
                    <th className="px-3 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort("tata")}
                        className="inline-flex items-center gap-1 hover:text-slate-900"
                      >
                        TATA
                        <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-5 py-3">Verdict</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {displayedResults.map((item) => {
                    const risk = getRiskClasses(item.risk_tier);
                    const fyShort = item.current_year.fiscal_year.split(" ")[0];
                    return (
                      <tr
                        key={item.company.symbol}
                        onClick={() => onInspectCompany(item.company.symbol)}
                        className="group cursor-pointer transition-colors hover:bg-emerald-50/40"
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <span className="font-numeric text-xs font-bold text-slate-900 group-hover:text-emerald-800">
                              {item.company.symbol}
                            </span>
                            <ArrowUpRight className="h-3.5 w-3.5 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-700" />
                          </div>
                          <div className="text-xs text-slate-500">{item.company.name}</div>
                        </td>
                        <td className="font-numeric px-4 py-3.5 text-center text-xs font-semibold text-slate-600">
                          {fyShort}
                        </td>
                        <td className={`font-numeric px-4 py-3.5 text-right text-sm font-extrabold ${risk.text}`}>
                          {formatScore(item.m_score_8)}
                        </td>
                        <td className="font-numeric px-4 py-3.5 text-right text-xs font-semibold text-slate-600">
                          {formatScore(item.m_score_5)}
                        </td>
                        <td className="font-numeric px-3 py-3.5 text-right text-xs text-slate-700">
                          {getCompVal(item, "DSRI").toFixed(2)}
                        </td>
                        <td className="font-numeric px-3 py-3.5 text-right text-xs text-slate-700">
                          {getCompVal(item, "GMI").toFixed(2)}
                        </td>
                        <td className="font-numeric px-3 py-3.5 text-right text-xs text-slate-700">
                          {getCompVal(item, "AQI").toFixed(2)}
                        </td>
                        <td className="font-numeric px-3 py-3.5 text-right text-xs text-slate-700">
                          {getCompVal(item, "SGI").toFixed(2)}
                        </td>
                        <td className="font-numeric px-3 py-3.5 text-right text-xs text-slate-700">
                          {getCompVal(item, "TATA").toFixed(3)}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${risk.badge}`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${risk.dot}`} />
                            {item.risk_tier === "high"
                              ? "Likely Manipulator"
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
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
              <p className="font-bold">Skipped / Unavailable Symbols ({data.errors.length})</p>
              <ul className="mt-1.5 space-y-1">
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
