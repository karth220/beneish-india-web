import { Fragment } from "react";
import { Download } from "lucide-react";
import type { BeneishAnalysis } from "../types";
import {
  downloadResultsCsv,
  downloadResultsJson,
  formatMoney,
  formatYoY,
} from "../utils/format";

interface FinancialsTableProps {
  analysis: BeneishAnalysis;
  classicAqi: boolean;
  onToggleClassicAqi: (classic: boolean) => void;
}

interface RowSpec {
  group: "Income Statement" | "Balance Sheet" | "Cash Flow";
  label: string;
  current: number | null | undefined;
  prior: number | null | undefined;
}

export function FinancialsTable({
  analysis,
  classicAqi,
  onToggleClassicAqi,
}: FinancialsTableProps) {
  const cur = analysis.current_year;
  const prev = analysis.prior_year;
  const currency = cur.currency || analysis.company.currency || "INR";
  const curGp = cur.gross_profit ?? cur.revenue - cur.cost_of_revenue;
  const prevGp = prev.gross_profit ?? prev.revenue - prev.cost_of_revenue;

  const rows: RowSpec[] = [
    { group: "Income Statement", label: "Revenue (Net Sales)", current: cur.revenue, prior: prev.revenue },
    { group: "Income Statement", label: "Cost of Revenue (COGS)", current: cur.cost_of_revenue, prior: prev.cost_of_revenue },
    { group: "Income Statement", label: "Gross Profit", current: curGp, prior: prevGp },
    { group: "Income Statement", label: "SG&A Expense", current: cur.sga_expense, prior: prev.sga_expense },
    { group: "Income Statement", label: "Net Income (Continuing Ops)", current: cur.net_income, prior: prev.net_income },
    { group: "Balance Sheet", label: "Trade Receivables", current: cur.receivables, prior: prev.receivables },
    { group: "Balance Sheet", label: "Total Current Assets", current: cur.current_assets, prior: prev.current_assets },
    { group: "Balance Sheet", label: "Net PP&E (Fixed Assets)", current: cur.net_ppe, prior: prev.net_ppe },
    { group: "Balance Sheet", label: "Long-Term Investments", current: cur.long_term_investments, prior: prev.long_term_investments },
    { group: "Balance Sheet", label: "Total Assets", current: cur.total_assets, prior: prev.total_assets },
    { group: "Balance Sheet", label: "Total Current Liabilities", current: cur.current_liabilities, prior: prev.current_liabilities },
    { group: "Balance Sheet", label: "Long-Term Debt", current: cur.long_term_debt, prior: prev.long_term_debt },
    { group: "Cash Flow", label: "Depreciation & Amortization", current: cur.depreciation, prior: prev.depreciation },
    { group: "Cash Flow", label: "Operating Cash Flow (CFO)", current: cur.operating_cash_flow, prior: prev.operating_cash_flow },
  ];

  const groups: RowSpec["group"][] = ["Income Statement", "Balance Sheet", "Cash Flow"];
  const slug = analysis.company.symbol.replace(/[^a-zA-Z0-9]/g, "_").toLowerCase();

  return (
    <section className="slick-card overflow-hidden rounded-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] px-6 py-5">
        <div>
          <span className="font-numeric text-[10px] font-semibold tracking-widest text-slate-500 uppercase">
            Statement Inputs ({currency.toUpperCase() === "INR" ? "₹ Crores" : currency})
          </span>
          <h3 className="mt-1 text-base font-semibold tracking-tight text-white">
            Side-by-Side Financial Comparison
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/[0.06]">
            <input
              type="checkbox"
              checked={classicAqi}
              onChange={(e) => onToggleClassicAqi(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-white/20 bg-transparent accent-emerald-400"
            />
            <span>Classic 1999 AQI</span>
          </label>

          <button
            type="button"
            onClick={() => downloadResultsCsv([analysis], `beneish_${slug}.csv`)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-white"
          >
            <Download className="h-3.5 w-3.5 text-slate-400" />
            CSV
          </button>
          <button
            type="button"
            onClick={() => downloadResultsJson([analysis], `beneish_${slug}.json`)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-white"
          >
            <Download className="h-3.5 w-3.5 text-slate-400" />
            JSON
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-white/[0.06] bg-white/[0.02] text-[10px] font-semibold tracking-widest text-slate-500 uppercase">
              <th className="px-6 py-3">Line Item</th>
              <th className="font-numeric px-6 py-3 text-right">{cur.fiscal_year}</th>
              <th className="font-numeric px-6 py-3 text-right">{prev.fiscal_year}</th>
              <th className="px-6 py-3 text-right">YoY</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {groups.map((grp) => (
              <Fragment key={grp}>
                <tr className="bg-white/[0.02]">
                  <td
                    colSpan={4}
                    className="font-numeric px-6 py-2 text-[10px] font-semibold tracking-widest text-emerald-400/90 uppercase"
                  >
                    {grp}
                  </td>
                </tr>
                {rows
                  .filter((r) => r.group === grp)
                  .map((row) => {
                    const yoy = formatYoY(row.current, row.prior);
                    const isPositive = yoy.startsWith("+");
                    const isNegative = yoy.startsWith("-");
                    return (
                      <tr key={row.label} className="transition-colors hover:bg-white/[0.025]">
                        <td className="px-6 py-3 text-[13px] text-slate-300">{row.label}</td>
                        <td className="font-numeric px-6 py-3 text-right text-[13px] font-medium text-white">
                          {formatMoney(row.current, currency)}
                        </td>
                        <td className="font-numeric px-6 py-3 text-right text-[13px] text-slate-500">
                          {formatMoney(row.prior, currency)}
                        </td>
                        <td className="font-numeric px-6 py-3 text-right text-xs font-medium">
                          <span
                            className={`inline-block rounded px-1.5 py-0.5 ${
                              isPositive
                                ? "bg-emerald-500/10 text-emerald-400"
                                : isNegative
                                ? "bg-rose-500/10 text-rose-400"
                                : "text-slate-600"
                            }`}
                          >
                            {yoy}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
