import { useState } from "react";
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  Download,
  FileUp,
  Loader2,
  Sparkles,
} from "lucide-react";
import { calculateManual, uploadCsvFile } from "../api";
import type { BatchResponse, BeneishAnalysis, FinancialYearInput } from "../types";
import { ScoreGauge } from "./ScoreGauge";
import { ContributionChart } from "./ContributionChart";
import { ComponentGrid } from "./ComponentGrid";
import { formatScore, getRiskClasses } from "../utils/format";

const HEALTHY_SAMPLE: {
  symbol: string;
  name: string;
  current: FinancialYearInput;
  prior: FinancialYearInput;
} = {
  symbol: "BHARATMFG.NS",
  name: "Bharat Precision Manufacturing Ltd",
  current: {
    fiscal_year: "FY2025",
    revenue: 5420,
    cost_of_revenue: 3250,
    receivables: 710,
    current_assets: 2150,
    net_ppe: 1820,
    long_term_investments: 310,
    total_assets: 4650,
    depreciation: 210,
    sga_expense: 640,
    current_liabilities: 1180,
    long_term_debt: 520,
    net_income: 580,
    operating_cash_flow: 645,
    currency: "INR Cr",
  },
  prior: {
    fiscal_year: "FY2024",
    revenue: 4850,
    cost_of_revenue: 2930,
    receivables: 620,
    current_assets: 1920,
    net_ppe: 1710,
    long_term_investments: 280,
    total_assets: 4260,
    depreciation: 195,
    sga_expense: 575,
    current_liabilities: 1090,
    long_term_debt: 590,
    net_income: 495,
    operating_cash_flow: 540,
    currency: "INR Cr",
  },
};

const RED_FLAG_SAMPLE: {
  symbol: string;
  name: string;
  current: FinancialYearInput;
  prior: FinancialYearInput;
} = {
  symbol: "DECCANAGRO.NS",
  name: "Deccan Agro Exports Ltd (Red-Flag Demo)",
  current: {
    fiscal_year: "FY2025",
    revenue: 1850,
    cost_of_revenue: 1320,
    receivables: 480,
    current_assets: 620,
    net_ppe: 510,
    long_term_investments: 40,
    total_assets: 1820,
    depreciation: 52,
    sga_expense: 245,
    current_liabilities: 410,
    long_term_debt: 380,
    net_income: 260,
    operating_cash_flow: -45,
    currency: "INR Cr",
  },
  prior: {
    fiscal_year: "FY2024",
    revenue: 1210,
    cost_of_revenue: 740,
    receivables: 135,
    current_assets: 490,
    net_ppe: 495,
    long_term_investments: 35,
    total_assets: 1240,
    depreciation: 68,
    sga_expense: 160,
    current_liabilities: 255,
    long_term_debt: 210,
    net_income: 125,
    operating_cash_flow: 140,
    currency: "INR Cr",
  },
};

type NumericKey = Exclude<keyof FinancialYearInput, "fiscal_year" | "currency" | "gross_profit">;

const FORM_FIELDS: { key: NumericKey; label: string; hint: string }[] = [
  { key: "revenue", label: "Revenue (Net Sales)", hint: "Total operating revenue" },
  { key: "cost_of_revenue", label: "Cost of Revenue (COGS)", hint: "Direct material & production cost" },
  { key: "receivables", label: "Trade Receivables", hint: "Debtors / accounts receivable" },
  { key: "current_assets", label: "Total Current Assets", hint: "Cash, inventory, receivables, etc." },
  { key: "net_ppe", label: "Net PP&E (Fixed Assets)", hint: "Property, plant & equipment net" },
  { key: "long_term_investments", label: "Long-Term Investments", hint: "Non-current financial investments" },
  { key: "total_assets", label: "Total Assets", hint: "Balance sheet total assets" },
  { key: "depreciation", label: "Depreciation & Amort.", hint: "Annual D&A (positive number)" },
  { key: "sga_expense", label: "SG&A Expense (Optional)", hint: "Leave 0 if unavailable in Ind-AS" },
  { key: "current_liabilities", label: "Total Current Liabilities", hint: "Short-term obligations & payables" },
  { key: "long_term_debt", label: "Long-Term Debt", hint: "Non-current borrowings (0 if debt-free)" },
  { key: "net_income", label: "Net Income (PAT)", hint: "Profit from continuing operations" },
  { key: "operating_cash_flow", label: "Operating Cash Flow (CFO)", hint: "Cash generated from operations" },
];

export function ManualCalculator() {
  const [mode, setMode] = useState<"form" | "csv">("form");
  const [symbol, setSymbol] = useState(HEALTHY_SAMPLE.symbol);
  const [name, setName] = useState(HEALTHY_SAMPLE.name);
  const [currentYr, setCurrentYr] = useState<FinancialYearInput>(HEALTHY_SAMPLE.current);
  const [priorYr, setPriorYr] = useState<FinancialYearInput>(HEALTHY_SAMPLE.prior);
  const [classicAqi, setClassicAqi] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BeneishAnalysis | null>(null);
  const [csvResults, setCsvResults] = useState<BatchResponse | null>(null);

  function loadPreset(sample: typeof HEALTHY_SAMPLE) {
    setSymbol(sample.symbol);
    setName(sample.name);
    setCurrentYr({ ...sample.current });
    setPriorYr({ ...sample.prior });
    setError(null);
  }

  function updateField(target: "current" | "prior", key: NumericKey, raw: string) {
    const num = raw === "" ? 0 : Number(raw);
    if (Number.isNaN(num)) return;
    if (target === "current") {
      setCurrentYr((prev) => ({ ...prev, [key]: key === "sga_expense" && raw === "" ? null : num }));
    } else {
      setPriorYr((prev) => ({ ...prev, [key]: key === "sga_expense" && raw === "" ? null : num }));
    }
  }

  async function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await calculateManual({
        symbol,
        name,
        exchange: "NSE",
        currency: "INR Cr",
        current_year: currentYr,
        prior_year: priorYr,
        classic_aqi: classicAqi,
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to compute manual Beneish M-Score.");
    } finally {
      setLoading(false);
    }
  }

  async function handleFileUpload(file: File | null) {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const res = await uploadCsvFile(file, classicAqi);
      setCsvResults(res);
      if (res.results.length > 0) {
        setResult(res.results[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to parse CSV file.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-emerald-700 uppercase">
            <Calculator className="h-3.5 w-3.5" />
            <span>Custom &amp; Unlisted Indian Companies</span>
          </div>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
            Manual Calculator &amp; Screener.in CSV Upload
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            Enter 2 consecutive fiscal years directly in ₹ Crores from annual reports or Screener.in,
            or upload a CSV file to compute Beneish M-Scores for unlisted Indian companies.
          </p>
        </div>

        {/* Mode Switch */}
        <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setMode("form")}
            className={`rounded-lg px-4 py-1.5 text-xs font-bold transition-all ${
              mode === "form" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600"
            }`}
          >
            Interactive Form
          </button>
          <button
            type="button"
            onClick={() => setMode("csv")}
            className={`rounded-lg px-4 py-1.5 text-xs font-bold transition-all ${
              mode === "csv" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600"
            }`}
          >
            CSV Batch Upload
          </button>
        </div>
      </div>

      {mode === "form" ? (
        <form onSubmit={handleFormSubmit} className="surface-card rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Quick-fill demo:</span>
              <button
                type="button"
                onClick={() => loadPreset(HEALTHY_SAMPLE)}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Healthy Indian Manufacturer
              </button>
              <button
                type="button"
                onClick={() => loadPreset(RED_FLAG_SAMPLE)}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-bold text-rose-800 hover:bg-rose-100"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Red-Flag Manipulator Demo
              </button>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-600">
              <input
                type="checkbox"
                checked={classicAqi}
                onChange={(e) => setClassicAqi(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 text-emerald-700"
              />
              Classic 1999 AQI
            </label>
          </div>

          {/* Company Identity */}
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600">Symbol / Code</label>
              <input
                type="text"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                className="font-numeric mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600">Company Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600">Current FY</label>
                <input
                  type="text"
                  value={currentYr.fiscal_year}
                  onChange={(e) => setCurrentYr((p) => ({ ...p, fiscal_year: e.target.value }))}
                  className="font-numeric mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600">Prior FY</label>
                <input
                  type="text"
                  value={priorYr.fiscal_year}
                  onChange={(e) => setPriorYr((p) => ({ ...p, fiscal_year: e.target.value }))}
                  className="font-numeric mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* 2-Column Financial Matrix */}
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                  <th className="py-2.5 pr-4">Financial Metric (₹ Crores)</th>
                  <th className="w-44 px-2 py-2.5 text-right">{currentYr.fiscal_year} (Current)</th>
                  <th className="w-44 pl-2 py-2.5 text-right">{priorYr.fiscal_year} (Prior)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {FORM_FIELDS.map(({ key, label, hint }) => (
                  <tr key={key}>
                    <td className="py-2.5 pr-4">
                      <div className="font-semibold text-slate-800">{label}</div>
                      <div className="text-[11px] text-slate-400">{hint}</div>
                    </td>
                    <td className="px-2 py-2">
                      <input
                        type="number"
                        step="any"
                        value={currentYr[key] ?? ""}
                        onChange={(e) => updateField("current", key, e.target.value)}
                        className="font-numeric w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-right text-sm font-semibold text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
                      />
                    </td>
                    <td className="py-2 pl-2">
                      <input
                        type="number"
                        step="any"
                        value={priorYr[key] ?? ""}
                        onChange={(e) => updateField("prior", key, e.target.value)}
                        className="font-numeric w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-right text-sm font-semibold text-slate-900 focus:border-emerald-600 focus:bg-white focus:outline-none"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800 disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Calculator className="h-4 w-4" />}
              Compute Beneish M-Score
            </button>
          </div>
        </form>
      ) : (
        <div className="surface-card rounded-2xl p-8">
          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-6 py-12 text-center transition-colors hover:border-emerald-500">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <FileUp className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-bold text-slate-900">
              Upload Indian Financial Statements CSV
            </h3>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">
              Include at least 2 fiscal years per company. Accepts flexible column aliases like{" "}
              <code className="rounded bg-slate-200/70 px-1">sales</code>,{" "}
              <code className="rounded bg-slate-200/70 px-1">cogs</code>,{" "}
              <code className="rounded bg-slate-200/70 px-1">debtors</code>,{" "}
              <code className="rounded bg-slate-200/70 px-1">pat</code>, and{" "}
              <code className="rounded bg-slate-200/70 px-1">cfo</code>.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800">
                <FileUp className="h-4 w-4" />
                <span>Choose CSV File</span>
                <input
                  type="file"
                  accept=".csv,text/csv"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e.target.files?.[0] ?? null)}
                />
              </label>
              <a
                href="/api/sample-csv"
                download="sample_indian_financials.csv"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-4 w-4" />
                Download Sample CSV
              </a>
            </div>
          </div>

          {csvResults && csvResults.results.length > 1 && (
            <div className="mt-6">
              <h4 className="mb-2 text-xs font-bold tracking-wider text-slate-500 uppercase">
                Uploaded Companies ({csvResults.results.length}) — Click to Inspect
              </h4>
              <div className="flex flex-wrap gap-2">
                {csvResults.results.map((r) => {
                  const risk = getRiskClasses(r.risk_tier);
                  const active = result?.company.symbol === r.company.symbol;
                  return (
                    <button
                      key={r.company.symbol}
                      type="button"
                      onClick={() => setResult(r)}
                      className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-all ${
                        active
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300"
                      }`}
                    >
                      <span className="font-numeric">{r.company.symbol}</span>
                      <span
                        className={`font-numeric rounded px-1.5 py-0.5 text-[11px] ${
                          active ? "bg-white/20 text-white" : risk.badge
                        }`}
                      >
                        {formatScore(r.m_score_8)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="font-bold">Calculation Error</p>
            <p className="mt-0.5 text-xs">{error}</p>
          </div>
        </div>
      )}

      {result && (
        <div className="space-y-6 border-t border-slate-200 pt-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold tracking-wider text-emerald-700 uppercase">
                Calculated Output
              </span>
              <h2 className="text-2xl font-extrabold text-slate-900">
                {result.company.name}{" "}
                <span className="font-numeric text-base font-bold text-slate-400">
                  ({result.company.symbol})
                </span>
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <ScoreGauge analysis={result} />
            <ContributionChart analysis={result} />
          </div>
          <ComponentGrid components={result.components} />
        </div>
      )}
    </div>
  );
}
