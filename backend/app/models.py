"""Pydantic data models for the Beneish M-Score India web API."""

from __future__ import annotations

from typing import Optional

from pydantic import BaseModel, Field


class FinancialYearInput(BaseModel):
    """Financial statement metrics for a single fiscal year."""

    fiscal_year: str = Field(..., examples=["FY2025"])
    revenue: float = Field(..., gt=0, description="Total revenue / net sales")
    cost_of_revenue: float = Field(..., ge=0, description="Cost of goods sold / cost of revenue")
    gross_profit: Optional[float] = Field(
        default=None, description="Explicit gross profit (defaults to revenue - cost_of_revenue)"
    )
    receivables: float = Field(..., ge=0, description="Trade / accounts receivables")
    current_assets: float = Field(..., ge=0, description="Total current assets")
    net_ppe: float = Field(..., ge=0, description="Net property, plant, and equipment")
    long_term_investments: float = Field(
        default=0.0, ge=0, description="Non-current / long-term investments"
    )
    total_assets: float = Field(..., gt=0, description="Total assets")
    depreciation: float = Field(..., ge=0, description="Depreciation & amortization (positive)")
    sga_expense: Optional[float] = Field(
        default=None, ge=0, description="Selling, general & administrative expenses"
    )
    current_liabilities: float = Field(..., ge=0, description="Total current liabilities")
    long_term_debt: float = Field(default=0.0, ge=0, description="Long-term borrowings / debt")
    net_income: float = Field(..., description="Net income from continuing operations (PAT)")
    operating_cash_flow: float = Field(..., description="Cash flow from operating activities (CFO)")
    currency: str = Field(default="INR")

    @property
    def effective_gross_profit(self) -> float:
        if self.gross_profit is not None:
            return self.gross_profit
        return self.revenue - self.cost_of_revenue


class CompanyMetadata(BaseModel):
    """Metadata describing an Indian listed or unlisted company."""

    symbol: str
    name: str
    exchange: str = "NSE"
    sector: Optional[str] = None
    industry: Optional[str] = None
    currency: str = "INR"
    market_cap: Optional[float] = None
    current_price: Optional[float] = None
    source: str = "yfinance"


class ComponentDetail(BaseModel):
    """Diagnostic breakdown and weighted contribution for a single Beneish component."""

    name: str
    full_name: str
    value: float
    coefficient: float
    neutral_value: float
    weighted_value: float
    impact_vs_neutral: float
    non_manipulator_mean: float
    manipulator_mean: float
    flag_threshold: float
    red_flag: bool
    imputed: bool
    formula: str
    interpretation: str


class BeneishAnalysis(BaseModel):
    """Full Beneish M-Score analysis for a single consecutive fiscal-year pair."""

    company: CompanyMetadata
    current_year: FinancialYearInput
    prior_year: FinancialYearInput
    m_score_8: float
    m_score_5: float
    neutral_baseline_8: float = -2.48
    threshold_8: float = -1.78
    threshold_conservative: float = -2.22
    is_likely_manipulator: bool
    risk_tier: str  # "low" | "watch" | "high"
    risk_label: str
    imputed_fields: list[str]
    components: list[ComponentDetail]
    warnings: list[str]


class TrendPoint(BaseModel):
    """Historical M-Score summary for a single fiscal year transition."""

    fiscal_year: str
    prior_fiscal_year: str
    short_label: str
    m_score_8: float
    m_score_5: float
    risk_tier: str
    is_likely_manipulator: bool
    year_offset: int


class CompanyReportResponse(BaseModel):
    """Primary response for single-company analysis including multi-year M-Score history."""

    selected: BeneishAnalysis
    history: list[BeneishAnalysis]
    trend: list[TrendPoint]


class ManualAnalysisRequest(BaseModel):
    """Request body for manual / Screener.in / unlisted company Beneish calculation."""

    symbol: str = Field(default="CUSTOM.NS")
    name: str = Field(default="Custom Indian Company")
    exchange: str = Field(default="NSE")
    sector: Optional[str] = None
    industry: Optional[str] = None
    currency: str = Field(default="INR Cr")
    current_year: FinancialYearInput
    prior_year: FinancialYearInput
    classic_aqi: bool = False


class BatchRequest(BaseModel):
    """Request body for multi-company or preset batch screening."""

    symbols: list[str] = Field(default_factory=list)
    preset: Optional[str] = None
    exchange: str = "NSE"
    year_offset: int = 0
    classic_aqi: bool = False


class BatchErrorItem(BaseModel):
    symbol: str
    error: str


class BatchResponse(BaseModel):
    """Response body for batch screening."""

    results: list[BeneishAnalysis]
    errors: list[BatchErrorItem]
    summary: dict[str, int]


class StockDirectoryItem(BaseModel):
    symbol: str
    name: str
    sector: str
    exchange: str = "NSE"


class PresetInfo(BaseModel):
    id: str
    label: str
    description: str
    tickers: list[str]
