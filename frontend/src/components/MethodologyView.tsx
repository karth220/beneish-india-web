const RATIOS = [
  {
    code: "DSRI",
    name: "Days Sales in Receivables Index",
    coeff: "+0.920",
    nonManip: "1.031",
    manip: "1.465",
    formula: "(Receivablesₜ / Salesₜ) ÷ (Receivablesₜ₋₁ / Salesₜ₋₁)",
    meaning: "Receivables rising disproportionately faster than sales can indicate looser credit policy or premature revenue recognition.",
  },
  {
    code: "GMI",
    name: "Gross Margin Index",
    coeff: "+0.528",
    nonManip: "1.014",
    manip: "1.193",
    formula: "Gross Marginₜ₋₁ ÷ Gross Marginₜ",
    meaning: "Values > 1.0 indicate gross margin compression, historically correlated with pressure to smooth or inflate earnings.",
  },
  {
    code: "AQI",
    name: "Asset Quality Index",
    coeff: "+0.404",
    nonManip: "1.039",
    manip: "1.254",
    formula: "[1 − (CAₜ + PP&Eₜ + LTIₜ) / TAₜ] ÷ [1 − (CAₜ₋₁ + PP&Eₜ₋₁ + LTIₜ₋₁) / TAₜ₋₁]",
    meaning: "Measures growth in non-current soft assets (intangibles, deferred costs), which may signal aggressive cost capitalization.",
  },
  {
    code: "SGI",
    name: "Sales Growth Index",
    coeff: "+0.892",
    nonManip: "1.134",
    manip: "1.607",
    formula: "Salesₜ ÷ Salesₜ₋₁",
    meaning: "Rapid top-line growth strains internal controls and creates high capital-market expectations to sustain profit expansion.",
  },
  {
    code: "DEPI",
    name: "Depreciation Index",
    coeff: "+0.115",
    nonManip: "1.001",
    manip: "1.077",
    formula: "[Depₜ₋₁ / (PP&Eₜ₋₁ + Depₜ₋₁)] ÷ [Depₜ / (PP&Eₜ + Depₜ)]",
    meaning: "Values > 1.0 indicate slower depreciation relative to fixed assets—potentially extending useful asset lives to lift PAT.",
  },
  {
    code: "SGAI",
    name: "SG&A Expense Index",
    coeff: "−0.172",
    nonManip: "1.054",
    manip: "1.041",
    formula: "(SG&Aₜ / Salesₜ) ÷ (SG&Aₜ₋₁ / Salesₜ₋₁)",
    meaning: "Captures overhead creep relative to revenue. Where Ind-AS Schedule III bundles SG&A, it is transparently imputed at 1.0.",
  },
  {
    code: "LVGI",
    name: "Leverage Index",
    coeff: "−0.327",
    nonManip: "1.037",
    manip: "1.111",
    formula: "[(CLₜ + LTDₜ) / TAₜ] ÷ [(CLₜ₋₁ + LTDₜ₋₁) / TAₜ₋₁]",
    meaning: "Values > 1.0 reflect rising liabilities relative to total assets, elevating debt-covenant compliance pressure.",
  },
  {
    code: "TATA",
    name: "Total Accruals to Total Assets",
    coeff: "+4.679",
    nonManip: "0.018",
    manip: "0.031",
    formula: "(Net Incomeₜ − Operating Cash Flowₜ) ÷ Total Assetsₜ",
    meaning: "The highest-weighted signal: measures accounting profit unsupported by cash flow. Negative TATA (CFO > PAT) reflects strong cash quality.",
  },
];

export function MethodologyView() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <span className="font-numeric text-[10px] font-semibold tracking-widest text-emerald-400 uppercase">
          Forensic Model Specification
        </span>
        <h1 className="mt-1 text-3xl font-semibold tracking-[-0.03em] text-white">
          Beneish M-Score &amp; Ind-AS Guide
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          Developed by Professor Messod D. Beneish (1999, <em>Financial Analysts Journal</em>), the
          M-Score synthesizes eight year-over-year financial statement ratios into a probabilistic
          indicator of earnings manipulation risk.
        </p>
      </div>

      {/* Formula Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="slick-card rounded-2xl p-6">
          <span className="font-numeric text-[10px] font-semibold tracking-widest text-emerald-400 uppercase">
            Primary · 8-Variable
          </span>
          <h2 className="mt-1 text-base font-semibold text-white">Full Beneish M-Score</h2>
          <div className="font-numeric slick-well mt-4 rounded-xl p-4 text-xs leading-relaxed text-emerald-300">
            M₈ = −4.84 + 0.920·DSRI + 0.528·GMI + 0.404·AQI + 0.892·SGI + 0.115·DEPI − 0.172·SGAI +
            4.679·TATA − 0.327·LVGI
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Steady-state neutral score is <strong className="font-numeric text-white">−2.480</strong>.
            Scores above <strong className="font-numeric text-rose-400">−1.78</strong> flag likely
            earnings manipulation.
          </p>
        </div>

        <div className="slick-card rounded-2xl p-6">
          <span className="font-numeric text-[10px] font-semibold tracking-widest text-slate-500 uppercase">
            Secondary · 5-Variable
          </span>
          <h2 className="mt-1 text-base font-semibold text-white">Compact Beneish M-Score</h2>
          <div className="font-numeric slick-well mt-4 rounded-xl p-4 text-xs leading-relaxed text-slate-200">
            M₅ = −6.065 + 0.823·DSRI + 0.906·GMI + 0.593·AQI + 0.717·SGI + 0.107·DEPI
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Omits SGAI, LVGI, and TATA; helpful secondary check under Ind-AS Schedule III. Reference
            cutoff is <strong className="font-numeric text-amber-400">−2.22</strong>.
          </p>
        </div>
      </div>

      {/* Cutoffs */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.06] p-5">
          <div className="font-numeric text-xs font-semibold text-emerald-400">
            Low Risk (&lt; −2.22)
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
            Financial ratios align closely with non-manipulator benchmarks and operating cash flow
            typically backs reported earnings.
          </p>
        </div>
        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/[0.06] p-5">
          <div className="font-numeric text-xs font-semibold text-amber-400">
            Watchlist (−2.22 to −1.78)
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
            Below primary red-flag cutoff but elevated versus neutral steady state. Monitor working
            capital and receivables over the next FY.
          </p>
        </div>
        <div className="rounded-2xl border border-rose-500/25 bg-rose-500/[0.07] p-5">
          <div className="font-numeric text-xs font-semibold text-rose-400">
            Likely Manipulator (&gt; −1.78)
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
            Heightened statistical risk of aggressive accounting. Always cross-verify auditor notes,
            related-party disclosures, and cash conversion.
          </p>
        </div>
      </div>

      {/* Indian Market Specifics */}
      <div className="slick-card rounded-2xl p-6">
        <h3 className="text-sm font-semibold text-white">Indian Market (NSE / BSE / Ind-AS) Notes</h3>
        <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-400">
          <li>
            <strong className="text-slate-200">Banks, NBFCs &amp; Insurers:</strong> Beneish
            M-Score does <em>not</em> apply to financial-sector institutions (e.g., HDFC Bank, SBI,
            Bajaj Finance) because their balance sheets lack standard Current Assets / COGS structures.
          </li>
          <li>
            <strong className="text-slate-200">Indian FY &amp; ₹ Crores:</strong> Statutory Indian
            fiscal years end 31 March (<code className="font-numeric text-slate-300">FY2026</code> =
            Apr 2025 – Mar 2026). All INR amounts render in <strong className="text-slate-200">₹ Crores</strong>.
          </li>
          <li>
            <strong className="text-slate-200">Schedule III Imputation:</strong> When SG&amp;A is
            not separately broken out, <code className="font-numeric text-slate-300">SGAI = 1.0</code>{" "}
            is applied transparently with an explicit <code className="font-numeric text-amber-300">IMPUTED</code> tag.
          </li>
        </ul>
      </div>

      {/* Table 2 Reference */}
      <div className="slick-card overflow-hidden rounded-2xl">
        <div className="border-b border-white/[0.06] px-6 py-4">
          <h3 className="text-sm font-semibold text-white">
            All Eight Forensic Indices &amp; Table 2 Benchmarks
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead>
              <tr className="border-b border-white/[0.06] bg-white/[0.02] text-[10px] font-semibold tracking-widest text-slate-500 uppercase">
                <th className="px-5 py-3">Index</th>
                <th className="px-4 py-3 text-right">Weight</th>
                <th className="px-4 py-3 text-right">Clean Mean</th>
                <th className="px-4 py-3 text-right">Manip Mean</th>
                <th className="px-5 py-3">Formula &amp; Interpretation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.04]">
              {RATIOS.map((r) => (
                <tr key={r.code} className="align-top">
                  <td className="px-5 py-3.5">
                    <div className="font-numeric text-xs font-bold text-white">{r.code}</div>
                    <div className="mt-0.5 text-[11px] text-slate-500">{r.name}</div>
                  </td>
                  <td className="font-numeric px-4 py-3.5 text-right font-semibold text-slate-200">
                    {r.coeff}
                  </td>
                  <td className="font-numeric px-4 py-3.5 text-right text-emerald-400">
                    {r.nonManip}
                  </td>
                  <td className="font-numeric px-4 py-3.5 text-right text-rose-400">
                    {r.manip}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="font-numeric text-[11px] text-slate-200">{r.formula}</div>
                    <p className="mt-1 leading-relaxed text-slate-400">{r.meaning}</p>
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
