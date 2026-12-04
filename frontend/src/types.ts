export interface FinancialYearInput {
  fiscal_year: string;
  revenue: number;
  cost_of_revenue: number;
  gross_profit?: number | null;
  receivables: number;
  current_assets: number;
  net_ppe: number;
  long_term_investments: number;
  total_assets: number;
  depreciation: number;
  sga_expense?: number | null;
  current_liabilities: number;
  long_term_debt: number;
  net_income: number;
  operating_cash_flow: number;
  currency: string;
}

export interface CompanyMetadata {
  symbol: string;
  name: string;
  exchange: string;
  sector?: string | null;
  industry?: string | null;
  currency: string;
  market_cap?: number | null;
  current_price?: number | null;
  source: string;
}

export interface ComponentDetail {
  name: string;
  full_name: string;
  value: number;
  coefficient: number;
  neutral_value: number;
  weighted_value: number;
  impact_vs_neutral: number;
  non_manipulator_mean: number;
  manipulator_mean: number;
  flag_threshold: number;
  red_flag: boolean;
  imputed: boolean;
  formula: string;
  interpretation: string;
}

export interface BeneishAnalysis {
  company: CompanyMetadata;
  current_year: FinancialYearInput;
  prior_year: FinancialYearInput;
  m_score_8: number;
  m_score_5: number;
  neutral_baseline_8: number;
  threshold_8: number;
  threshold_conservative: number;
  is_likely_manipulator: boolean;
  risk_tier: "low" | "watch" | "high";
  risk_label: string;
  imputed_fields: string[];
  components: ComponentDetail[];
  warnings: string[];
}

export interface TrendPoint {
  fiscal_year: string;
  prior_fiscal_year: string;
  short_label: string;
  m_score_8: number;
  m_score_5: number;
  risk_tier: "low" | "watch" | "high";
  is_likely_manipulator: boolean;
  year_offset: number;
}

export interface CompanyReportResponse {
  selected: BeneishAnalysis;
  history: BeneishAnalysis[];
  trend: TrendPoint[];
}

export interface BatchErrorItem {
  symbol: string;
  error: string;
}

export interface BatchResponse {
  results: BeneishAnalysis[];
  errors: BatchErrorItem[];
  summary: {
    total: number;
    high_risk: number;
    watchlist: number;
    low_risk: number;
  };
}

export interface PresetInfo {
  id: string;
  label: string;
  description: string;
  tickers: string[];
}

export interface StockDirectoryItem {
  symbol: string;
  name: string;
  sector: string;
  exchange: string;
}

export interface ManualAnalysisRequest {
  symbol: string;
  name: string;
  exchange: string;
  sector?: string | null;
  industry?: string | null;
  currency: string;
  current_year: FinancialYearInput;
  prior_year: FinancialYearInput;
  classic_aqi: boolean;
}

export type ActiveTab = "analyzer" | "screener" | "manual" | "methodology";
