import { Fragment } from "react";
import { Download, FileSpreadsheet } from "lucide-react";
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
    <section className="surface-card overflow-hidden rounded-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 px-6 py-5">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
            <span>Extracted Statement Inputs</span>
          </div>
          <h3 className="mt-0.5 text-lg font-bold text-slate-900">
            Side-by-Side Financial Comparison{" "}
            <span className="text-sm font-medium text-slate-400">
              ({currency.toUpperCase() === "INR" ? "₹ Crores" : currency})
            </span>
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* AQI Mode Toggle */}
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
            <input
              type="checkbox"
              checked={classicAqi}
              onChange={(e) => onToggleClassicAqi(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
            />
            <span>Classic 1999 AQI</span>
          </label>

          <button
            type="button"
            onClick={() => downloadResultsCsv([analysis], `beneish_${slug}.csv`)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:border-slate-300 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5 text-slate-500" />
            CSV
          </button>
          <button
            type="button"
            onClick={() => downloadResultsJson([analysis], `beneish_${slug}.json`)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:border-slate-300 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5 text-slate-500" />
            JSON
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              <th className="px-6 py-3">Financial Line Item</th>
              <th className="px-6 py-3 text-right">{cur.fiscal_year}</th>
              <th className="px-6 py-3 text-right">{prev.fiscal_year}</th>
              <th className="px-6 py-3 text-right">YoY Change</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {groups.map((grp) => (
              <Fragment key={grp}>
                <tr className="bg-slate-50/60">
                  <td
                    colSpan={4}
                    className="px-6 py-2 text-[11px] font-extrabold tracking-wider text-emerald-800 uppercase"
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
                      <tr key={row.label} className="hover:bg-slate-50/80">
                        <td className="px-6 py-3 font-medium text-slate-800">{row.label}</td>
                        <td className="font-numeric px-6 py-3 text-right font-semibold text-slate-900">
                          {formatMoney(row.current, currency)}
                        </td>
                        <td className="font-numeric px-6 py-3 text-right text-slate-500">
                          {formatMoney(row.prior, currency)}
                        </td>
                        <td className="font-numeric px-6 py-3 text-right text-xs font-bold">
                          <span
                            className={`inline-block rounded-md px-2 py-0.5 ${
                              isPositive
                                ? "bg-emerald-50 text-emerald-700"
                                : isNegative
                                ? "bg-rose-50 text-rose-700"
                                : "text-slate-400"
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
