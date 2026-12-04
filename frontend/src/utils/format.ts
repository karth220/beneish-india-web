import type { BeneishAnalysis } from "../types";

export function formatMoney(value: number | null | undefined, currency: string): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  const cur = (currency || "INR").toUpperCase();
  if (cur === "INR") {
    const crores = value / 1e7;
    return `₹${crores.toLocaleString("en-IN", {
      minimumFractionDigits: Math.abs(crores) < 100 ? 2 : 0,
      maximumFractionDigits: Math.abs(crores) < 100 ? 2 : 1,
    })} Cr`;
  }
  if (cur === "INR CR" || cur === "CR") {
    return `₹${value.toLocaleString("en-IN", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 2,
    })} Cr`;
  }
  return `${value.toLocaleString("en-US", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  })} ${currency}`;
}

export function formatMarketCap(value: number | null | undefined, currency = "INR"): string {
  if (!value) return "—";
  if (currency.toUpperCase() === "INR") {
    const cr = value / 1e7;
    if (cr >= 100000) {
      return `₹${(cr / 100000).toFixed(2)} Lakh Cr`;
    }
    return `₹${Math.round(cr).toLocaleString("en-IN")} Cr`;
  }
  return `${(value / 1e9).toFixed(2)}B ${currency}`;
}

export function formatYoY(current: number | null | undefined, prior: number | null | undefined): string {
  if (
    current === null ||
    current === undefined ||
    prior === null ||
    prior === undefined ||
    Math.abs(prior) < 1e-9
  ) {
    return "—";
  }
  const pct = ((current - prior) / Math.abs(prior)) * 100;
  const sign = pct > 0 ? "+" : "";
  return `${sign}${pct.toFixed(1)}%`;
}

export function formatScore(score: number): string {
  return `${score >= 0 ? "+" : ""}${score.toFixed(3)}`;
}

export function getRiskClasses(tier: "low" | "watch" | "high") {
  if (tier === "high") {
    return {
      text: "text-rose-700",
      bg: "bg-rose-50",
      border: "border-rose-200",
      badge: "bg-rose-100 text-rose-800 border-rose-200",
      dot: "bg-rose-600",
      stroke: "#e11d48",
    };
  }
  if (tier === "watch") {
    return {
      text: "text-amber-700",
      bg: "bg-amber-50",
      border: "border-amber-200",
      badge: "bg-amber-100 text-amber-900 border-amber-200",
      dot: "bg-amber-500",
      stroke: "#d97706",
    };
  }
  return {
    text: "text-emerald-700",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
    dot: "bg-emerald-600",
    stroke: "#059669",
  };
}

export function downloadResultsCsv(results: BeneishAnalysis[], filename: string): void {
  const headers = [
    "Symbol",
    "Company",
    "Exchange",
    "Sector",
    "Current FY",
    "Prior FY",
    "M-Score (8v)",
    "M-Score (5v)",
    "Risk Tier",
    "Verdict",
    "DSRI",
    "GMI",
    "AQI",
    "SGI",
    "DEPI",
    "SGAI",
    "LVGI",
    "TATA",
    "Imputed Fields",
  ];
  const escape = (val: unknown) => {
    const str = String(val ?? "");
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const rows = results.map((r) => {
    const byName = Object.fromEntries(r.components.map((c) => [c.name, c.value]));
    return [
      r.company.symbol,
      r.company.name,
      r.company.exchange,
      r.company.sector ?? "",
      r.current_year.fiscal_year,
      r.prior_year.fiscal_year,
      r.m_score_8.toFixed(4),
      r.m_score_5.toFixed(4),
      r.risk_tier,
      r.risk_label,
      byName.DSRI?.toFixed(4) ?? "",
      byName.GMI?.toFixed(4) ?? "",
      byName.AQI?.toFixed(4) ?? "",
      byName.SGI?.toFixed(4) ?? "",
      byName.DEPI?.toFixed(4) ?? "",
      byName.SGAI?.toFixed(4) ?? "",
      byName.LVGI?.toFixed(4) ?? "",
      byName.TATA?.toFixed(4) ?? "",
      r.imputed_fields.join(";"),
    ]
      .map(escape)
      .join(",");
  });
  const blob = new Blob([[headers.join(","), ...rows].join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  triggerDownload(blob, filename);
}

export function downloadResultsJson(results: BeneishAnalysis[], filename: string): void {
  const blob = new Blob([JSON.stringify(results, null, 2)], {
    type: "application/json;charset=utf-8;",
  });
  triggerDownload(blob, filename);
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
