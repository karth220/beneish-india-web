"""CSV upload parsing and sample template generation for manual Indian financials."""

from __future__ import annotations

import csv
import io
from typing import Iterable, Optional

from app.models import CompanyMetadata, FinancialYearInput

COLUMN_ALIASES: dict[str, tuple[str, ...]] = {
    "symbol": ("symbol", "ticker", "scrip", "company_code"),
    "name": ("name", "company", "company_name"),
    "exchange": ("exchange", "market"),
    "sector": ("sector",),
    "industry": ("industry",),
    "currency": ("currency", "unit"),
    "fiscal_year": ("fiscal_year", "fy", "year", "period"),
    "revenue": ("revenue", "sales", "net_sales", "total_revenue"),
    "cost_of_revenue": ("cost_of_revenue", "cogs", "cost_of_goods_sold", "cost_of_sales"),
    "gross_profit": ("gross_profit", "gp"),
    "receivables": ("receivables", "trade_receivables", "accounts_receivable", "debtors"),
    "current_assets": ("current_assets", "total_current_assets"),
    "net_ppe": ("net_ppe", "ppe", "net_fixed_assets", "property_plant_equipment"),
    "long_term_investments": (
        "long_term_investments",
        "lt_investments",
        "non_current_investments",
        "securities",
    ),
    "total_assets": ("total_assets", "assets"),
    "depreciation": ("depreciation", "depreciation_amortization", "dep", "da"),
    "sga_expense": ("sga_expense", "sga", "selling_general_admin"),
    "current_liabilities": ("current_liabilities", "total_current_liabilities"),
    "long_term_debt": ("long_term_debt", "lt_debt", "non_current_borrowings", "long_term_borrowings"),
    "net_income": ("net_income", "pat", "net_profit", "income_continuing_ops"),
    "operating_cash_flow": ("operating_cash_flow", "cfo", "cash_from_operations", "ocf"),
}

REQUIRED_NUMERIC_FIELDS = (
    "revenue",
    "cost_of_revenue",
    "receivables",
    "current_assets",
    "net_ppe",
    "total_assets",
    "depreciation",
    "current_liabilities",
    "long_term_debt",
    "net_income",
    "operating_cash_flow",
)

SAMPLE_CSV_CONTENT = """symbol,name,exchange,sector,industry,currency,fiscal_year,revenue,cost_of_revenue,receivables,current_assets,net_ppe,long_term_investments,total_assets,depreciation,sga_expense,current_liabilities,long_term_debt,net_income,operating_cash_flow
BHARATMFG.NS,Bharat Precision Manufacturing Ltd,NSE,Industrials,Industrial Machinery,INR Cr,FY2025,5420.0,3250.0,710.0,2150.0,1820.0,310.0,4650.0,210.0,640.0,1180.0,520.0,580.0,645.0
BHARATMFG.NS,Bharat Precision Manufacturing Ltd,NSE,Industrials,Industrial Machinery,INR Cr,FY2024,4850.0,2930.0,620.0,1920.0,1710.0,280.0,4260.0,195.0,575.0,1090.0,590.0,495.0,540.0
DECCANAGRO.NS,Deccan Agro Exports Ltd (Red Flag Demo),NSE,Consumer Defensive,Packaged Foods,INR Cr,FY2025,1850.0,1320.0,480.0,620.0,510.0,40.0,1820.0,52.0,245.0,410.0,380.0,260.0,-45.0
DECCANAGRO.NS,Deccan Agro Exports Ltd (Red Flag Demo),NSE,Consumer Defensive,Packaged Foods,INR Cr,FY2024,1210.0,740.0,135.0,490.0,495.0,35.0,1240.0,68.0,160.0,255.0,210.0,125.0,140.0
"""


def _resolve_header_map(fieldnames: Iterable[str]) -> dict[str, str]:
    normalized = {name.strip().lower(): name for name in fieldnames if name}
    mapping: dict[str, str] = {}
    for canonical, aliases in COLUMN_ALIASES.items():
        for alias in aliases:
            if alias in normalized:
                mapping[canonical] = normalized[alias]
                break
    return mapping


def _parse_float(
    row: dict[str, str], col: Optional[str], default: Optional[float] = None
) -> Optional[float]:
    if not col:
        return default
    raw = (row.get(col) or "").strip().replace(",", "")
    if not raw:
        return default
    return float(raw)


def _fy_sort_key(fy: str) -> tuple[int, str]:
    digits = "".join(ch for ch in fy if ch.isdigit())
    year_num = int(digits[:4]) if len(digits) >= 4 else 0
    return (year_num, fy)


def parse_csv_text(
    csv_text: str,
    source_name: str = "upload.csv",
) -> list[tuple[CompanyMetadata, FinancialYearInput, FinancialYearInput]]:
    """Parse CSV text into (CompanyMetadata, current_year, prior_year) pairs."""
    reader = csv.DictReader(io.StringIO(csv_text.lstrip("\ufeff")))
    if not reader.fieldnames:
        raise ValueError("Uploaded CSV has no header row.")

    hmap = _resolve_header_map(reader.fieldnames)
    missing = [f for f in ("symbol", "fiscal_year", *REQUIRED_NUMERIC_FIELDS) if f not in hmap]
    if missing:
        raise ValueError(f"CSV is missing required columns: {', '.join(missing)}")

    grouped: dict[str, list[tuple[CompanyMetadata, FinancialYearInput]]] = {}
    for idx, row in enumerate(reader, start=2):
        symbol = (row.get(hmap["symbol"]) or "").strip()
        fy = (row.get(hmap["fiscal_year"]) or "").strip()
        if not symbol or not fy:
            continue

        try:
            currency = (
                (row.get(hmap["currency"]) or "INR Cr").strip() if "currency" in hmap else "INR Cr"
            )
            meta = CompanyMetadata(
                symbol=symbol,
                name=(row.get(hmap["name"]) or symbol).strip() if "name" in hmap else symbol,
                exchange=(row.get(hmap["exchange"]) or "NSE").strip() if "exchange" in hmap else "NSE",
                sector=(row.get(hmap["sector"]) or None) if "sector" in hmap else None,
                industry=(row.get(hmap["industry"]) or None) if "industry" in hmap else None,
                currency=currency or "INR Cr",
                source=f"csv:{source_name}",
            )
            fy_data = FinancialYearInput(
                fiscal_year=fy,
                revenue=_parse_float(row, hmap["revenue"]) or 0.0,
                cost_of_revenue=_parse_float(row, hmap["cost_of_revenue"]) or 0.0,
                gross_profit=_parse_float(row, hmap.get("gross_profit")),
                receivables=_parse_float(row, hmap["receivables"]) or 0.0,
                current_assets=_parse_float(row, hmap["current_assets"]) or 0.0,
                net_ppe=_parse_float(row, hmap["net_ppe"]) or 0.0,
                long_term_investments=_parse_float(row, hmap.get("long_term_investments"), 0.0)
                or 0.0,
                total_assets=_parse_float(row, hmap["total_assets"]) or 0.0,
                depreciation=_parse_float(row, hmap["depreciation"]) or 0.0,
                sga_expense=_parse_float(row, hmap.get("sga_expense")),
                current_liabilities=_parse_float(row, hmap["current_liabilities"]) or 0.0,
                long_term_debt=_parse_float(row, hmap["long_term_debt"]) or 0.0,
                net_income=_parse_float(row, hmap["net_income"]) or 0.0,
                operating_cash_flow=_parse_float(row, hmap["operating_cash_flow"]) or 0.0,
                currency=currency or "INR Cr",
            )
        except ValueError as exc:
            raise ValueError(f"Invalid value on CSV row {idx} ({symbol}): {exc}") from exc

        grouped.setdefault(symbol, []).append((meta, fy_data))

    if not grouped:
        raise ValueError("CSV contains no valid company financial rows.")

    pairs: list[tuple[CompanyMetadata, FinancialYearInput, FinancialYearInput]] = []
    for symbol, entries in grouped.items():
        if len(entries) < 2:
            raise ValueError(
                f"Company '{symbol}' has only {len(entries)} fiscal year row(s); at least 2 consecutive years are required."
            )
        entries.sort(key=lambda item: _fy_sort_key(item[1].fiscal_year), reverse=True)
        meta, current_fy = entries[0]
        _, prior_fy = entries[1]
        pairs.append((meta, current_fy, prior_fy))

    return pairs
