"""Yahoo Finance Indian company (NSE/BSE) statement fetcher with multi-year history & TTL cache."""

from __future__ import annotations

import math
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime
from typing import Any, Iterable, Optional

import pandas as pd
import yfinance as yf

from app.calculator import calculate_beneish_m_score, is_financial_sector
from app.models import (
    BeneishAnalysis,
    CompanyMetadata,
    CompanyReportResponse,
    FinancialYearInput,
    TrendPoint,
)
from app.presets import (
    COMMON_ALIASES,
    KNOWN_NSE_SYMBOLS,
    normalize_indian_ticker,
    resolve_indian_symbol,
)

CACHE_TTL_SECONDS = 900  # 15 minutes
_REPORT_CACHE: dict[tuple[str, bool], tuple[float, CompanyReportResponse]] = {}


class FinancialDataError(RuntimeError):
    """Raised when required financial statements cannot be retrieved or parsed."""


def clear_cache() -> None:
    """Clear the in-memory report cache."""
    _REPORT_CACHE.clear()


def _is_valid_number(val: Any) -> bool:
    if val is None:
        return False
    try:
        fval = float(val)
        return not (math.isnan(fval) or math.isinf(fval))
    except (TypeError, ValueError):
        return False


def _extract_value(
    df: pd.DataFrame,
    col: Any,
    candidates: Iterable[str],
    default: Optional[float] = None,
) -> Optional[float]:
    if df is None or df.empty or col not in df.columns:
        return default
    index_lookup = {str(idx).strip().lower(): idx for idx in df.index}
    for label in candidates:
        key = label.strip().lower()
        if key in index_lookup:
            raw = df.loc[index_lookup[key], col]
            if _is_valid_number(raw):
                return float(raw)
    return default


def _format_indian_fy(period_end: Any) -> tuple[str, str]:
    """Return (full_label, short_label), e.g. ('FY2026 (2026-03-31)', 'FY2026')."""
    if isinstance(period_end, pd.Timestamp):
        dt = period_end.to_pydatetime()
    elif isinstance(period_end, datetime):
        dt = period_end
    else:
        s = str(period_end)
        return s, s
    short = f"FY{dt.year}"
    return f"{short} ({dt.strftime('%Y-%m-%d')})", short


def _align_periods(
    income_stmt: pd.DataFrame,
    balance_sheet: pd.DataFrame,
    cashflow: pd.DataFrame,
) -> list[tuple[Any, Any, Any]]:
    if income_stmt is None or income_stmt.empty:
        raise FinancialDataError("Income statement is empty or unavailable for this symbol.")
    if balance_sheet is None or balance_sheet.empty:
        raise FinancialDataError("Balance sheet is empty or unavailable for this symbol.")
    if cashflow is None or cashflow.empty:
        raise FinancialDataError("Cash flow statement is empty or unavailable for this symbol.")

    def _by_year(df: pd.DataFrame) -> dict[int, Any]:
        mapping: dict[int, Any] = {}
        for col in df.columns:
            ts = pd.to_datetime(col, errors="coerce")
            if pd.notna(ts):
                yr = int(ts.year)
                if yr not in mapping or ts > pd.to_datetime(mapping[yr]):
                    mapping[yr] = col
        return mapping

    inc_years = _by_year(income_stmt)
    bs_years = _by_year(balance_sheet)
    cf_years = _by_year(cashflow)

    common_years = sorted(
        set(inc_years.keys()) & set(bs_years.keys()) & set(cf_years.keys()),
        reverse=True,
    )
    return [(inc_years[y], bs_years[y], cf_years[y]) for y in common_years]


def _build_year_data(
    inc_df: pd.DataFrame,
    bs_df: pd.DataFrame,
    cf_df: pd.DataFrame,
    inc_col: Any,
    bs_col: Any,
    cf_col: Any,
    currency: str,
) -> tuple[FinancialYearInput, str, list[str]]:
    notes: list[str] = []
    fy_label, short_label = _format_indian_fy(inc_col)

    revenue = _extract_value(inc_df, inc_col, ("Total Revenue", "Operating Revenue"))
    if revenue is None or revenue <= 0:
        raise FinancialDataError(f"Missing or non-positive Total Revenue for {fy_label}.")

    cost_of_revenue = _extract_value(
        inc_df, inc_col, ("Cost Of Revenue", "Reconciled Cost Of Revenue")
    )
    gross_profit = _extract_value(inc_df, inc_col, ("Gross Profit",))
    if cost_of_revenue is None:
        if gross_profit is not None:
            cost_of_revenue = max(0.0, revenue - gross_profit)
        else:
            cost_of_revenue = max(
                0.0,
                _extract_value(inc_df, inc_col, ("Operating Expense", "Total Expenses"), default=0.0)
                or 0.0,
            )
            notes.append(
                f"Cost of Revenue was not explicitly reported for {fy_label}; approximated from operating expenses."
            )

    receivables = max(
        0.0,
        _extract_value(
            bs_df,
            bs_col,
            ("Accounts Receivable", "Receivables", "Gross Accounts Receivable"),
            default=0.0,
        )
        or 0.0,
    )

    current_assets = _extract_value(bs_df, bs_col, ("Current Assets", "Total Current Assets"))
    if current_assets is None:
        raise FinancialDataError(
            f"Missing Current Assets for {fy_label} (common for banks/NBFCs/insurers)."
        )

    net_ppe = max(
        0.0,
        _extract_value(bs_df, bs_col, ("Net PPE", "Properties", "Gross PPE"), default=0.0) or 0.0,
    )

    lt_investments = max(
        0.0,
        _extract_value(
            bs_df,
            bs_col,
            (
                "Investments And Advances",
                "Long Term Equity Investment",
                "Investmentin Financial Assets",
                "Other Investments",
            ),
            default=0.0,
        )
        or 0.0,
    )

    total_assets = _extract_value(bs_df, bs_col, ("Total Assets",))
    if total_assets is None or total_assets <= 0:
        raise FinancialDataError(f"Missing or non-positive Total Assets for {fy_label}.")

    depreciation = _extract_value(
        cf_df,
        cf_col,
        ("Depreciation And Amortization", "Depreciation Amortization Depletion", "Depreciation"),
    )
    if depreciation is None:
        depreciation = (
            _extract_value(
                inc_df,
                inc_col,
                (
                    "Reconciled Depreciation",
                    "Depreciation And Amortization In Income Statement",
                    "Depreciation Income Statement",
                ),
                default=0.0,
            )
            or 0.0
        )
    depreciation = abs(depreciation)

    sga_expense = _extract_value(
        inc_df,
        inc_col,
        (
            "Selling General And Administration",
            "General And Administrative Expense",
            "Selling And Marketing Expense",
        ),
        default=None,
    )
    if sga_expense is not None and sga_expense < 0:
        sga_expense = abs(sga_expense)

    current_liabilities = _extract_value(
        bs_df, bs_col, ("Current Liabilities", "Total Current Liabilities")
    )
    if current_liabilities is None:
        raise FinancialDataError(
            f"Missing Current Liabilities for {fy_label} (common for banks/NBFCs/insurers)."
        )

    long_term_debt = max(
        0.0,
        _extract_value(
            bs_df,
            bs_col,
            ("Long Term Debt", "Long Term Debt And Capital Lease Obligation"),
            default=0.0,
        )
        or 0.0,
    )

    net_income = _extract_value(
        inc_df,
        inc_col,
        (
            "Net Income From Continuing Operation Net Minority Interest",
            "Net Income Continuous Operations",
            "Net Income Common Stockholders",
            "Net Income",
        ),
    )
    if net_income is None:
        raise FinancialDataError(f"Missing Net Income for {fy_label}.")

    operating_cash_flow = _extract_value(
        cf_df,
        cf_col,
        ("Operating Cash Flow", "Cash Flow From Continuing Operating Activities"),
    )
    if operating_cash_flow is None:
        raise FinancialDataError(f"Missing Operating Cash Flow for {fy_label}.")

    year_model = FinancialYearInput(
        fiscal_year=fy_label,
        revenue=revenue,
        cost_of_revenue=max(0.0, cost_of_revenue),
        gross_profit=gross_profit,
        receivables=receivables,
        current_assets=max(0.0, current_assets),
        net_ppe=net_ppe,
        long_term_investments=lt_investments,
        total_assets=total_assets,
        depreciation=depreciation,
        sga_expense=sga_expense,
        current_liabilities=max(0.0, current_liabilities),
        long_term_debt=long_term_debt,
        net_income=net_income,
        operating_cash_flow=operating_cash_flow,
        currency=currency,
    )
    return year_model, short_label, notes


def _fetch_report_for_resolved_symbol(
    symbol: str,
    exch: str,
    *,
    year_offset: int = 0,
    classic_aqi: bool = False,
    use_cache: bool = True,
) -> CompanyReportResponse:
    """Fetch and compute Beneish M-Score history for an exact Yahoo Finance Indian ticker."""
    cache_key = (symbol, classic_aqi)

    now = time.time()
    cached = _REPORT_CACHE.get(cache_key)
    if use_cache and cached and (now - cached[0]) < CACHE_TTL_SECONDS:
        base_report = cached[1]
        idx = min(year_offset, len(base_report.history) - 1)
        return CompanyReportResponse(
            selected=base_report.history[idx],
            history=base_report.history,
            trend=base_report.trend,
        )

    ticker = yf.Ticker(symbol)

    def _get_info() -> dict[str, Any]:
        try:
            return ticker.info or {}
        except Exception:
            return {}

    # Fetch metadata and all 3 annual financial statements concurrently for 2-3x faster analysis
    with ThreadPoolExecutor(max_workers=4) as pool:
        f_info = pool.submit(_get_info)
        f_inc = pool.submit(lambda: ticker.income_stmt)
        f_bs = pool.submit(lambda: ticker.balance_sheet)
        f_cf = pool.submit(lambda: ticker.cashflow)

        info = f_info.result()
        inc_df = f_inc.result()
        bs_df = f_bs.result()
        cf_df = f_cf.result()

    currency = str(info.get("financialCurrency") or info.get("currency") or "INR")
    company_name = str(info.get("longName") or info.get("shortName") or symbol)
    market_cap = float(info["marketCap"]) if _is_valid_number(info.get("marketCap")) else None
    price = (
        float(info["currentPrice"])
        if _is_valid_number(info.get("currentPrice"))
        else (
            float(info["regularMarketPrice"])
            if _is_valid_number(info.get("regularMarketPrice"))
            else None
        )
    )

    metadata = CompanyMetadata(
        symbol=symbol,
        name=company_name,
        exchange=exch,
        sector=info.get("sector"),
        industry=info.get("industry"),
        currency=currency,
        market_cap=market_cap,
        current_price=price,
        source="yfinance",
    )

    aligned = _align_periods(inc_df, bs_df, cf_df)
    if len(aligned) < 2:
        raise FinancialDataError(
            f"{symbol}: Need at least 2 aligned annual fiscal years, found {len(aligned)}."
        )

    # Extract each usable period (newest-first)
    extracted: list[tuple[FinancialYearInput, str, list[str]]] = []
    first_error: Optional[Exception] = None
    for inc_col, bs_col, cf_col in aligned:
        try:
            extracted.append(
                _build_year_data(inc_df, bs_df, cf_df, inc_col, bs_col, cf_col, currency)
            )
        except FinancialDataError as exc:
            if first_error is None:
                first_error = exc
            continue

    if len(extracted) < 2:
        detail = str(first_error) if first_error else "Insufficient annual statement fields."
        if is_financial_sector(metadata.sector, metadata.industry):
            raise FinancialDataError(
                f"{metadata.symbol} ({metadata.name}) is in {metadata.sector or 'Financial Services'}"
                f"{f' / {metadata.industry}' if metadata.industry else ''}: Beneish M-Score is not "
                f"applicable to banks, NBFCs, or insurers ({detail})"
            )
        raise FinancialDataError(f"{symbol}: {detail}")

    history: list[BeneishAnalysis] = []
    trend: list[TrendPoint] = []
    for offset in range(len(extracted) - 1):
        cur_fy, cur_short, notes_cur = extracted[offset]
        prev_fy, _, notes_prev = extracted[offset + 1]
        analysis = calculate_beneish_m_score(
            metadata,
            cur_fy,
            prev_fy,
            include_lt_investments_in_aqi=not classic_aqi,
            extra_warnings=notes_cur + notes_prev,
        )
        history.append(analysis)
        trend.append(
            TrendPoint(
                fiscal_year=cur_fy.fiscal_year,
                prior_fiscal_year=prev_fy.fiscal_year,
                short_label=cur_short,
                m_score_8=analysis.m_score_8,
                m_score_5=analysis.m_score_5,
                risk_tier=analysis.risk_tier,
                is_likely_manipulator=analysis.is_likely_manipulator,
                year_offset=offset,
            )
        )

    # Sort trend chronologically (oldest -> newest) for clean left-to-right charting
    trend_chronological = list(reversed(trend))
    full_report = CompanyReportResponse(
        selected=history[0],
        history=history,
        trend=trend_chronological,
    )
    if use_cache:
        _REPORT_CACHE[cache_key] = (now, full_report)

    idx = min(year_offset, len(history) - 1)
    return CompanyReportResponse(
        selected=history[idx],
        history=history,
        trend=trend_chronological,
    )


def fetch_company_report(
    raw_symbol: str,
    *,
    exchange: str = "NSE",
    year_offset: int = 0,
    classic_aqi: bool = False,
    use_cache: bool = True,
) -> CompanyReportResponse:
    """Fetch consecutive annual Beneish M-Score analyses, auto-resolving partial Indian company names."""
    cleaned = raw_symbol.strip()
    if not cleaned:
        raise ValueError("Ticker symbol or company name cannot be empty.")

    upper = cleaned.upper()
    is_explicit_ticker = upper.endswith((".NS", ".BO")) or ":" in upper or upper.isdigit()

    # If the user typed a multi-word company name, known alias, or partial name not matching an exact
    # NSE symbol (e.g. "laurus", "suzlon", "laurus labs"), resolve instantly via our local 2,600+ index!
    if not is_explicit_ticker and (
        " " in cleaned
        or cleaned.lower() in COMMON_ALIASES
        or (upper not in KNOWN_NSE_SYMBOLS)
    ):
        resolved = resolve_indian_symbol(cleaned, default_exchange=exchange)
        if resolved:
            res_sym, res_exch = resolved
            return _fetch_report_for_resolved_symbol(
                res_sym,
                res_exch,
                year_offset=year_offset,
                classic_aqi=classic_aqi,
                use_cache=use_cache,
            )

    symbol, exch = normalize_indian_ticker(cleaned, default_exchange=exchange)
    try:
        return _fetch_report_for_resolved_symbol(
            symbol,
            exch,
            year_offset=year_offset,
            classic_aqi=classic_aqi,
            use_cache=use_cache,
        )
    except FinancialDataError as primary_err:
        # If an exact ticker lookup failed because the user typed a partial name (e.g. "kaynes", "suzlon"),
        # fall back to live Indian equity search to find the real NSE/BSE ticker!
        if not is_explicit_ticker and "not applicable to banks" not in str(primary_err).lower():
            resolved = resolve_indian_symbol(cleaned, default_exchange=exchange)
            if resolved and resolved[0] != symbol:
                return _fetch_report_for_resolved_symbol(
                    resolved[0],
                    resolved[1],
                    year_offset=year_offset,
                    classic_aqi=classic_aqi,
                    use_cache=use_cache,
                )
        raise


def batch_screen_companies(
    symbols: Iterable[str],
    *,
    exchange: str = "NSE",
    year_offset: int = 0,
    classic_aqi: bool = False,
    max_workers: int = 4,
) -> tuple[list[BeneishAnalysis], list[tuple[str, str]]]:
    """Concurrently screen multiple Indian tickers using a bounded thread pool."""
    unique_symbols = list(dict.fromkeys(s.strip() for s in symbols if s.strip()))
    results: list[BeneishAnalysis] = []
    errors: list[tuple[str, str]] = []

    def _run_one(sym: str) -> BeneishAnalysis:
        report = fetch_company_report(
            sym,
            exchange=exchange,
            year_offset=year_offset,
            classic_aqi=classic_aqi,
        )
        return report.selected

    with ThreadPoolExecutor(max_workers=max(1, min(max_workers, len(unique_symbols) or 1))) as pool:
        future_map = {pool.submit(_run_one, sym): sym for sym in unique_symbols}
        for future in as_completed(future_map):
            sym = future_map[future]
            try:
                results.append(future.result())
            except Exception as exc:
                errors.append((sym, str(exc)))

    results.sort(key=lambda item: item.m_score_8, reverse=True)
    return results, errors
