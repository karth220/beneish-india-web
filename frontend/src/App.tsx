import { useState } from "react";
import { AlertTriangle, ArrowUpRight, BarChart3, Calculator, Layers, TrendingUp } from "lucide-react";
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
    <div className="flex min-h-screen flex-col bg-[#07090E] text-slate-100">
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
              {error && (
                <div className="mx-auto mb-8 max-w-3xl rounded-2xl border border-rose-500/25 bg-rose-500/[0.08] p-5">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                    <div>
                      <h3 className="text-sm font-semibold text-rose-200">
                        Unable to calculate Beneish M-Score for &ldquo;{lastSymbol}&rdquo;
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-rose-300/90">{error}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Landing Overview (minimal, editorial, obsidian) */}
              {!report && !loading && (
                <div className="space-y-8 py-6">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="slick-card rounded-2xl p-6">
                      <BarChart3 className="h-5 w-5 text-emerald-400" strokeWidth={1.75} />
                      <h3 className="mt-4 text-sm font-semibold text-white">
                        Every NSE &amp; BSE Equity
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                        Live partial-name search across Indian listings, Ind-AS statement parsing in
                        ₹ Crores, and automatic bank/NBFC safeguards.
                      </p>
                    </div>

                    <div className="slick-card rounded-2xl p-6">
                      <TrendingUp className="h-5 w-5 text-emerald-400" strokeWidth={1.75} />
                      <h3 className="mt-4 text-sm font-semibold text-white">
                        Multi-Year Trend &amp; Attribution
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                        Track M-Score progression across fiscal years and decompose the exact point
                        contribution of each forensic variable.
                      </p>
                    </div>

                    <div className="slick-card rounded-2xl p-6">
                      <Layers className="h-5 w-5 text-emerald-400" strokeWidth={1.75} />
                      <h3 className="mt-4 text-sm font-semibold text-white">
                        Sector Baskets &amp; Unlisted CSV
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                        Screen NIFTY IT, Pharma, FMCG, Auto, and Bluechip cohorts or upload custom
                        Screener.in / annual report spreadsheets.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab("screener")}
                      className="slick-card slick-card-hover group flex items-center justify-between rounded-2xl p-6 text-left"
                    >
                      <div>
                        <span className="font-numeric text-[10px] font-semibold tracking-widest text-emerald-400 uppercase">
                          Watchlist Screening
                        </span>
                        <h3 className="mt-1 text-base font-semibold text-white">
                          Open NSE Sector Screener
                        </h3>
                        <p className="mt-1 text-xs text-slate-400">
                          Rank curated non-financial cohorts and jump straight into any company.
                        </p>
                      </div>
                      <ArrowUpRight className="h-5 w-5 shrink-0 text-slate-500 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab("manual")}
                      className="slick-card slick-card-hover group flex items-center justify-between rounded-2xl p-6 text-left"
                    >
                      <div>
                        <span className="font-numeric text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
                          Custom / Private Firms
                        </span>
                        <h3 className="mt-1 text-base font-semibold text-white">
                          Manual Calculator &amp; CSV Upload
                        </h3>
                        <p className="mt-1 text-xs text-slate-400">
                          Run the 1-click red-flag manipulator demo or score custom ₹ Crore numbers.
                        </p>
                      </div>
                      <Calculator className="h-5 w-5 shrink-0 text-slate-500 transition-colors group-hover:text-white" />
                    </button>
                  </div>
                </div>
              )}

              {/* Active Company Bento Dashboard */}
              {activeAnalysis && report && (
                <div className="space-y-6">
                  {/* Sleek Ticker Identity Strip */}
                  <div className="slick-card flex flex-wrap items-center justify-between gap-4 rounded-2xl px-6 py-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
                          {activeAnalysis.company.name}
                        </h1>
                        <span className="font-numeric rounded-md border border-white/10 bg-white/[0.05] px-2 py-0.5 text-xs font-semibold text-slate-200">
                          {activeAnalysis.company.symbol}
                        </span>
                        <span className="font-numeric rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                          {activeAnalysis.company.exchange}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-400">
                        {activeAnalysis.company.sector || "Sector N/A"}
                        {activeAnalysis.company.industry
                          ? ` · ${activeAnalysis.company.industry}`
                          : ""}{" "}
                        <span className="text-slate-600">|</span>{" "}
                        <span className="font-numeric text-slate-300">
                          {activeAnalysis.current_year.fiscal_year}
                        </span>{" "}
                        vs{" "}
                        <span className="font-numeric text-slate-400">
                          {activeAnalysis.prior_year.fiscal_year}
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-6">
                      {activeAnalysis.company.current_price && (
                        <div className="text-right">
                          <div className="font-numeric text-[10px] font-medium tracking-wider text-slate-500 uppercase">
                            Price
                          </div>
                          <div className="font-numeric text-lg font-semibold text-white">
                            ₹
                            {activeAnalysis.company.current_price.toLocaleString("en-IN", {
                              maximumFractionDigits: 2,
                            })}
                          </div>
                        </div>
                      )}
                      {activeAnalysis.company.market_cap && (
                        <div className="border-l border-white/[0.08] pl-6 text-right">
                          <div className="font-numeric text-[10px] font-medium tracking-wider text-slate-500 uppercase">
                            Market Cap
                          </div>
                          <div className="font-numeric text-lg font-semibold text-white">
                            {formatMarketCap(
                              activeAnalysis.company.market_cap,
                              activeAnalysis.company.currency
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Warnings Banner */}
                  {activeAnalysis.warnings.length > 0 && (
                    <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.07] p-4">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                        <div className="space-y-1 text-xs text-amber-200">
                          <p className="font-semibold">Data &amp; Applicability Notes</p>
                          {activeAnalysis.warnings.map((w, idx) => (
                            <p key={idx} className="text-amber-200/85">
                              • {w}
                            </p>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Top Bento Row: Gauge + Trend & Factor Attribution */}
                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                    <div className="lg:col-span-4">
                      <ScoreGauge analysis={activeAnalysis} />
                    </div>
                    <div className="grid grid-cols-1 gap-5 lg:col-span-8">
                      <TrendChart
                        trend={report.trend}
                        selectedYearOffset={selectedYearOffset}
                        onSelectYearOffset={setSelectedYearOffset}
                      />
                      <ContributionChart analysis={activeAnalysis} />
                    </div>
                  </div>

                  {/* 8 Forensic Signal Cards */}
                  <ComponentGrid components={activeAnalysis.components} />

                  {/* Side-by-Side Indian Financials */}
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

      <footer className="mt-16 border-t border-white/[0.06] bg-[#07090E]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-300">beneish / india</span>
            <span className="text-slate-700">·</span>
            <span>Beneish (1999) Forensic Earnings Model</span>
          </div>
          <p className="text-center text-[11px] text-slate-600 sm:text-right">
            Probabilistic forensic screen for research only. Not investment advice or proof of fraud.
          </p>
        </div>
      </footer>
    </div>
  );
}
