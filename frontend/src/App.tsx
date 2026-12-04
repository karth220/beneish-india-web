import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Building2,
  Calculator,
  Layers,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { analyzeCompany } from "./api";
import { BatchScreener } from "./components/BatchScreener";
import { ComponentGrid } from "./components/ComponentGrid";
import { ContributionChart } from "./components/ContributionChart";
import { FinancialsTable } from "./components/FinancialsTable";
import { HeroSearch } from "./components/HeroSearch";
import { ManualCalculator } from "./components/ManualCalculator";
import { MethodologyView } from "./components/MethodologyView";
import { Navbar } from "./components/Navbar";
import { ScoreGauge } from "./components/ScoreGauge";
import { TrendChart } from "./components/TrendChart";
import type { ActiveTab, CompanyReportResponse } from "./types";
import { formatMarketCap } from "./utils/format";

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("analyzer");
  const [exchange, setExchange] = useState<"NSE" | "BSE">("NSE");
  const [classicAqi, setClassicAqi] = useState(false);

  const [report, setReport] = useState<CompanyReportResponse | null>(null);
  const [selectedYearOffset, setSelectedYearOffset] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSymbol, setLastSymbol] = useState<string>("");

  async function runAnalyze(
    symbol: string,
    exch: "NSE" | "BSE" = exchange,
    useClassicAqi: boolean = classicAqi
  ) {
    setActiveTab("analyzer");
    setLoading(true);
    setError(null);
    setLastSymbol(symbol);
    try {
      const data = await analyzeCompany(symbol, {
        exchange: exch,
        yearOffset: 0,
        classicAqi: useClassicAqi,
      });
      setReport(data);
      setLastSymbol(data.selected.company.symbol);
      setSelectedYearOffset(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to analyze ${symbol}.`);
      setReport(null);
    } finally {
      setLoading(false);
    }
  }

  function handleToggleClassicAqi(nextClassic: boolean) {
    setClassicAqi(nextClassic);
    if (lastSymbol) {
      runAnalyze(lastSymbol, exchange, nextClassic);
    }
  }

  const activeAnalysis = report
    ? report.history[Math.min(selectedYearOffset, report.history.length - 1)]
    : null;

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F8FA] text-slate-900">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onLogoClick={() => {
          setActiveTab("analyzer");
          setReport(null);
          setError(null);
        }}
      />

      <main className="flex-1">
        {activeTab === "analyzer" && (
          <>
            <HeroSearch
              compact={Boolean(report)}
              loading={loading}
              initialSymbol={lastSymbol}
              exchange={exchange}
              onExchangeChange={setExchange}
              onAnalyze={(sym, exch) => runAnalyze(sym, exch, classicAqi)}
            />

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
              {/* Error Callout */}
              {error && (
                <div className="mx-auto mb-8 max-w-3xl rounded-2xl border border-rose-200 bg-rose-50 p-5 shadow-xs">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                    <div>
                      <h3 className="text-sm font-bold text-rose-900">
                        Unable to Calculate Beneish M-Score for &ldquo;{lastSymbol}&rdquo;
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-rose-800">{error}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Landing Feature Showcase (when no company analyzed yet) */}
              {!report && !loading && (
                <div className="space-y-12 py-4">
                  {/* Three Value Pillars */}
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                    <div className="surface-card rounded-2xl p-6">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70">
                        <BarChart3 className="h-5 w-5" />
                      </div>
                      <h3 className="mt-4 text-base font-bold text-slate-900">
                        Live NSE &amp; BSE Ind-AS Extraction
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        Pulls multi-year annual income, balance sheet, and cash flow statements in{" "}
                        <strong>₹ Crores</strong>, computes all 8 Beneish indices, and warns
                        automatically on banks and NBFCs.
                      </p>
                    </div>

                    <div className="surface-card rounded-2xl p-6">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700 ring-1 ring-amber-200/70">
                        <TrendingUp className="h-5 w-5" />
                      </div>
                      <h3 className="mt-4 text-base font-bold text-slate-900">
                        Multi-Year Trend &amp; Factor Attribution
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        Visualize how a company&apos;s M-Score evolves across consecutive Indian
                        fiscal years and inspect the exact algebraic point impact of every variable.
                      </p>
                    </div>

                    <div className="surface-card rounded-2xl p-6">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-800 ring-1 ring-slate-200">
                        <Layers className="h-5 w-5" />
                      </div>
                      <h3 className="mt-4 text-base font-bold text-slate-900">
                        Sector Screening &amp; Unlisted CSV Mode
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        Batch-screen NIFTY IT, FMCG, Pharma, Auto, or Bluechip baskets in seconds,
                        or upload Screener.in / annual-report CSV data for private Indian firms.
                      </p>
                    </div>
                  </div>

                  {/* Action Cards */}
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab("screener")}
                      className="surface-card group flex items-center justify-between rounded-2xl p-6 text-left transition-all hover:-translate-y-0.5 hover:border-emerald-300"
                    >
                      <div>
                        <span className="text-[11px] font-bold tracking-wider text-emerald-700 uppercase">
                          Sector Watchlists
                        </span>
                        <h3 className="mt-1 text-lg font-bold text-slate-900">
                          Open NSE Sector Screener
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          Rank NIFTY Bluechip, IT, FMCG, Pharma, or Auto companies side-by-side.
                        </p>
                      </div>
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition-colors group-hover:bg-emerald-700 group-hover:text-white">
                        <ArrowRight className="h-5 w-5" />
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab("manual")}
                      className="surface-card group flex items-center justify-between rounded-2xl p-6 text-left transition-all hover:-translate-y-0.5 hover:border-emerald-300"
                    >
                      <div>
                        <span className="text-[11px] font-bold tracking-wider text-amber-700 uppercase">
                          Screener.in / Annual Reports
                        </span>
                        <h3 className="mt-1 text-lg font-bold text-slate-900">
                          Try Manual Form &amp; CSV Upload
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          Test a live red-flag manipulator demo or calculate M-Score from custom ₹ Cr numbers.
                        </p>
                      </div>
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition-colors group-hover:bg-slate-900 group-hover:text-white">
                        <Calculator className="h-5 w-5" />
                      </div>
                    </button>
                  </div>
                </div>
              )}

              {/* Active Company Forensic Dashboard */}
              {activeAnalysis && report && (
                <div className="space-y-8">
                  {/* Company Header Strip */}
                  <div className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-emerald-400 shadow-sm">
                        <Building2 className="h-6 w-6" />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
                            {activeAnalysis.company.name}
                          </h1>
                          <span className="font-numeric rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-800">
                            {activeAnalysis.company.symbol}
                          </span>
                          <span className="rounded-lg bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200/70">
                            {activeAnalysis.company.exchange}
                          </span>
                        </div>
                        <p className="mt-1 text-xs font-medium text-slate-500">
                          {activeAnalysis.company.sector || "Sector N/A"}
                          {activeAnalysis.company.industry
                            ? ` · ${activeAnalysis.company.industry}`
                            : ""}{" "}
                          · Comparing{" "}
                          <strong className="text-slate-700">
                            {activeAnalysis.current_year.fiscal_year}
                          </strong>{" "}
                          vs{" "}
                          <strong className="text-slate-700">
                            {activeAnalysis.prior_year.fiscal_year}
                          </strong>
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-5">
                      {activeAnalysis.company.current_price && (
                        <div className="text-right">
                          <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                            Share Price
                          </div>
                          <div className="font-numeric text-lg font-extrabold text-slate-900">
                            ₹{activeAnalysis.company.current_price.toLocaleString("en-IN", {
                              maximumFractionDigits: 2,
                            })}
                          </div>
                        </div>
                      )}
                      {activeAnalysis.company.market_cap && (
                        <div className="border-l border-slate-200 pl-5 text-right">
                          <div className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                            Market Cap
                          </div>
                          <div className="font-numeric text-lg font-extrabold text-slate-900">
                            {formatMarketCap(
                              activeAnalysis.company.market_cap,
                              activeAnalysis.company.currency
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Warnings Banner (if any) */}
                  {activeAnalysis.warnings.length > 0 && (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                        <div className="space-y-1 text-xs text-amber-950">
                          <p className="font-bold">Data &amp; Applicability Notes</p>
                          {activeAnalysis.warnings.map((w, idx) => (
                            <p key={idx}>• {w}</p>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Top Visual Row: Gauge + Trend + Factor Attribution */}
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-4">
                      <ScoreGauge analysis={activeAnalysis} />
                    </div>
                    <div className="grid grid-cols-1 gap-6 lg:col-span-8">
                      <TrendChart
                        trend={report.trend}
                        selectedYearOffset={selectedYearOffset}
                        onSelectYearOffset={setSelectedYearOffset}
                      />
                      <ContributionChart analysis={activeAnalysis} />
                    </div>
                  </div>

                  {/* 8 Forensic Ratio Cards */}
                  <ComponentGrid components={activeAnalysis.components} />

                  {/* Extracted Side-by-Side Financials */}
                  <FinancialsTable
                    analysis={activeAnalysis}
                    classicAqi={classicAqi}
                    onToggleClassicAqi={handleToggleClassicAqi}
                  />
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === "screener" && (
          <BatchScreener
            onInspectCompany={(sym) => {
              const exch = sym.toUpperCase().endsWith(".BO") ? "BSE" : "NSE";
              setExchange(exch);
              runAnalyze(sym, exch, classicAqi);
            }}
          />
        )}

        {activeTab === "manual" && <ManualCalculator />}

        {activeTab === "methodology" && <MethodologyView />}
      </main>

      {/* Clean Institutional Footer */}
      <footer className="mt-12 border-t border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-semibold text-slate-700">
            <ShieldCheck className="h-4 w-4 text-emerald-700" />
            <span>BeneishIndia</span>
            <span className="text-slate-300">·</span>
            <span className="font-normal text-slate-500">
              Beneish (1999) Forensic Earnings Screen for NSE &amp; BSE
            </span>
          </div>
          <p className="text-center text-[11px] text-slate-400 sm:text-right">
            Probabilistic forensic screen for educational &amp; research use only. Not investment
            advice or proof of fraud.
          </p>
        </div>
      </footer>
    </div>
  );
}
