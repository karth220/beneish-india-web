import { AlertTriangle, BookOpen, CheckCircle2, Info, Scale } from "lucide-react";

const RATIOS = [
  {
    code: "DSRI",
    name: "Days Sales in Receivables Index",
    coeff: "+0.920",
    nonManip: "1.031",
    manip: "1.465",
    formula: "(Receivablesₜ / Salesₜ) ÷ (Receivablesₜ₋₁ / Salesₜ₋₁)",
    meaning: "A large jump suggests receivables are outpacing sales—often due to channel stuffing, credit relaxation, or aggressive revenue recognition.",
  },
  {
    code: "GMI",
    name: "Gross Margin Index",
    coeff: "+0.528",
    nonManip: "1.014",
    manip: "1.193",
    formula: "Gross Marginₜ₋₁ ÷ Gross Marginₜ",
    meaning: "Values > 1.0 indicate gross margins narrowed compared to last year, raising management pressure to manipulate bottom-line profits.",
  },
  {
    code: "AQI",
    name: "Asset Quality Index",
    coeff: "+0.404",
    nonManip: "1.039",
    manip: "1.254",
    formula: "[1 − (CAₜ + PP&Eₜ + LTIₜ) / TAₜ] ÷ [1 − (CAₜ₋₁ + PP&Eₜ₋₁ + LTIₜ₋₁) / TAₜ₋₁]",
    meaning: "Tracks the share of non-current assets outside hard PP&E and investments. Spikes may reflect capitalizing operating expenses into intangibles or deferred costs.",
  },
  {
    code: "SGI",
    name: "Sales Growth Index",
    coeff: "+0.892",
    nonManip: "1.134",
    manip: "1.607",
    formula: "Salesₜ ÷ Salesₜ₋₁",
    meaning: "High growth itself is not misconduct, but high-growth Indian equities face intense valuation multiples and capital-raising pressure.",
  },
  {
    code: "DEPI",
    name: "Depreciation Index",
    coeff: "+0.115",
    nonManip: "1.001",
    manip: "1.077",
    formula: "[Depₜ₋₁ / (PP&Eₜ₋₁ + Depₜ₋₁)] ÷ [Depₜ / (PP&Eₜ + Depₜ)]",
    meaning: "Values > 1.0 imply slower depreciation rates relative to fixed assets—potentially extending asset useful lives under Ind-AS 16 to boost PAT.",
  },
  {
    code: "SGAI",
    name: "SG&A Expense Index",
    coeff: "−0.172",
    nonManip: "1.054",
    manip: "1.041",
    formula: "(SG&Aₜ / Salesₜ) ÷ (SG&Aₜ₋₁ / Salesₜ₋₁)",
    meaning: "Measures rising selling, general, and administrative cost ratios. Under Ind-AS Schedule III, if SG&A is not split out separately, it is neutrally imputed at 1.0 with an explicit notice.",
  },
  {
    code: "LVGI",
    name: "Leverage Index",
    coeff: "−0.327",
    nonManip: "1.037",
    manip: "1.111",
    formula: "[(CLₜ + LTDₜ) / TAₜ] ÷ [(CLₜ₋₁ + LTDₜ₋₁) / TAₜ₋₁]",
    meaning: "Values > 1.0 reflect increasing leverage, which historically heightens debt-covenant compliance pressure.",
  },
  {
    code: "TATA",
    name: "Total Accruals to Total Assets",
    coeff: "+4.679",
    nonManip: "0.018",
    manip: "0.031",
    formula: "(Net Incomeₜ − Operating Cash Flowₜ) ÷ Total Assetsₜ",
    meaning: "The single highest-weighted factor: measures how much accounting profit lacks cash backing. Negative TATA (CFO > PAT) is a strong earnings-quality hallmark.",
  },
];

export function MethodologyView() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-emerald-700 uppercase">
          <BookOpen className="h-3.5 w-3.5" />
          <span>Forensic Accounting Reference</span>
        </div>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
          Beneish M-Score Methodology &amp; Indian Ind-AS Notes
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Developed by Professor Messod D. Beneish (1999, <em>Financial Analysts Journal</em>), the
          M-Score combines eight financial-statement ratios into a probit-derived forensic indicator
          designed to flag companies with a heightened probability of earnings manipulation.
        </p>
      </div>

      {/* Formula Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="surface-card rounded-2xl p-6">
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
            Primary Model
          </span>
          <h2 className="mt-2 text-lg font-bold text-slate-900">8-Variable Beneish M-Score</h2>
          <div className="font-numeric mt-3 rounded-xl bg-slate-900 p-4 text-xs leading-relaxed text-emerald-300">
            M₈ = −4.84 + 0.920·DSRI + 0.528·GMI + 0.404·AQI + 0.892·SGI + 0.115·DEPI − 0.172·SGAI +
            4.679·TATA − 0.327·LVGI
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-600">
            A steady-state neutral company (all 7 indices = 1.0, TATA = 0.0) scores{" "}
            <strong className="font-numeric text-slate-900">−2.480</strong>. Scores above{" "}
            <strong className="font-numeric text-rose-700">−1.78</strong> flag likely manipulation.
          </p>
        </div>

        <div className="surface-card rounded-2xl p-6">
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
            Secondary Reference
          </span>
          <h2 className="mt-2 text-lg font-bold text-slate-900">5-Variable Beneish M-Score</h2>
          <div className="font-numeric mt-3 rounded-xl bg-slate-800 p-4 text-xs leading-relaxed text-slate-200">
            M₅ = −6.065 + 0.823·DSRI + 0.906·GMI + 0.593·AQI + 0.717·SGI + 0.107·DEPI
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-600">
            Omits SGAI, LVGI, and TATA; useful as a cross-check when Ind-AS statements do not break
            out SG&amp;A cleanly. Standard reference cutoff is{" "}
            <strong className="font-numeric text-amber-700">−2.22</strong>.
          </p>
        </div>
      </div>

      {/* Threshold Guide */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            <span>Low Risk (&lt; −2.22)</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-emerald-900/80">
            Financial ratios align closely with non-manipulator benchmarks and operating cash flows
            typically back reported profits.
          </p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-900">
            <Scale className="h-4 w-4" />
            <span>Watchlist (−2.22 to −1.78)</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-amber-950/80">
            Below Beneish&apos;s primary −1.78 cutoff, but elevated relative to steady state. Worth
            inspecting receivables growth, capex capitalization, and working capital trends.
          </p>
        </div>
        <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-rose-800">
            <AlertTriangle className="h-4 w-4" />
            <span>Likely Manipulator (&gt; −1.78)</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-rose-950/80">
            Higher statistical likelihood of aggressive accounting. Always verify against auditor
            qualifications, related-party notes, and multi-year cash conversion before concluding.
          </p>
        </div>
      </div>

      {/* Indian Market Specifics */}
      <div className="surface-card rounded-2xl p-6">
        <div className="flex items-center gap-2 text-base font-bold text-slate-900">
          <Info className="h-5 w-5 text-emerald-700" />
          <span>Indian Market (NSE / BSE / Ind-AS) Practical Nuances</span>
        </div>
        <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-600">
          <li>
            <strong className="text-slate-900">Banks, NBFCs &amp; Insurance Companies:</strong>{" "}
            Beneish M-Score is <em>not applicable</em> to financial-sector institutions (e.g., HDFC
            Bank, SBI, Bajaj Finance) because they do not use standard Current Assets / COGS /
            Inventory balance sheets. Our engine automatically detects and flags financial-sector
            tickers.
          </li>
          <li>
            <strong className="text-slate-900">Indian Fiscal Year Convention:</strong> Statutory
            Indian financials close on 31 March (e.g., <code className="font-numeric">FY2026</code>{" "}
            spans April 2025 – March 2026). All INR values are presented in{" "}
            <strong>₹ Crores</strong> (1 Crore = 10 million).
          </li>
          <li>
            <strong className="text-slate-900">Ind-AS Schedule III Reporting:</strong> Where
            companies bundle SG&amp;A under &ldquo;Other Expenses&rdquo; without separate
            disclosure, the engine transparently imputes <code className="font-numeric">SGAI = 1.0</code>{" "}
            and highlights an <code className="font-numeric">IMPUTED</code> tag instead of silently
            distorting the score.
          </li>
        </ul>
      </div>

      {/* 8-Ratio Reference Table */}
      <div className="surface-card overflow-hidden rounded-2xl">
        <div className="border-b border-slate-200 px-6 py-4">
          <h3 className="text-base font-bold text-slate-900">
            All Eight Forensic Indices &amp; Table 2 Benchmarks
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 font-bold tracking-wider text-slate-500 uppercase">
                <th className="px-5 py-3">Index</th>
                <th className="px-4 py-3 text-right">Weight</th>
                <th className="px-4 py-3 text-right">Non-Manip</th>
                <th className="px-4 py-3 text-right">Manip</th>
                <th className="px-5 py-3">Formula &amp; Meaning</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {RATIOS.map((r) => (
                <tr key={r.code} className="align-top">
                  <td className="px-5 py-3.5">
                    <div className="font-numeric text-sm font-extrabold text-slate-900">
                      {r.code}
                    </div>
                    <div className="text-[11px] font-medium text-slate-500">{r.name}</div>
                  </td>
                  <td className="font-numeric px-4 py-3.5 text-right font-bold text-slate-800">
                    {r.coeff}
                  </td>
                  <td className="font-numeric px-4 py-3.5 text-right text-emerald-700">
                    {r.nonManip}
                  </td>
                  <td className="font-numeric px-4 py-3.5 text-right font-semibold text-rose-700">
                    {r.manip}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="font-numeric text-[11px] font-semibold text-slate-800">
                      {r.formula}
                    </div>
                    <p className="mt-1 leading-relaxed text-slate-500">{r.meaning}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
