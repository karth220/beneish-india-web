"""Unit & API integration tests for the Beneish M-Score India FastAPI backend."""

from __future__ import annotations

from unittest.mock import MagicMock, patch

import pandas as pd
import pytest
from fastapi.testclient import TestClient

from app.fetcher import clear_cache
from app.io_utils import SAMPLE_CSV_CONTENT
from app.main import app

client = TestClient(app)


def _mock_yf_ticker() -> MagicMock:
    cols = [
        pd.Timestamp("2026-03-31"),
        pd.Timestamp("2025-03-31"),
        pd.Timestamp("2024-03-31"),
    ]
    inc = pd.DataFrame(
        {
            cols[0]: [13200e7, 7600e7, 5600e7, 1600e7, 1950e7],
            cols[1]: [12000e7, 7000e7, 5000e7, 1500e7, 1800e7],
            cols[2]: [11000e7, 6500e7, 4500e7, 1400e7, 1600e7],
        },
        index=[
            "Total Revenue",
            "Cost Of Revenue",
            "Gross Profit",
            "Selling General And Administration",
            "Net Income From Continuing Operation Net Minority Interest",
        ],
    )
    bs = pd.DataFrame(
        {
            cols[0]: [1420e7, 4900e7, 3700e7, 1100e7, 11800e7, 2350e7, 750e7],
            cols[1]: [1300e7, 4500e7, 3500e7, 1000e7, 11000e7, 2200e7, 800e7],
            cols[2]: [1200e7, 4200e7, 3300e7, 900e7, 10200e7, 2100e7, 900e7],
        },
        index=[
            "Accounts Receivable",
            "Current Assets",
            "Net PPE",
            "Investments And Advances",
            "Total Assets",
            "Current Liabilities",
            "Long Term Debt",
        ],
    )
    cf = pd.DataFrame(
        {
            cols[0]: [430e7, 2300e7],
            cols[1]: [400e7, 2100e7],
            cols[2]: [380e7, 1850e7],
        },
        index=["Depreciation And Amortization", "Operating Cash Flow"],
    )
    mock = MagicMock()
    mock.info = {
        "longName": "Mock Bharat Tech Limited",
        "sector": "Technology",
        "industry": "Information Technology Services",
        "financialCurrency": "INR",
        "marketCap": 185000e7,
        "currentPrice": 3420.5,
    }
    mock.income_stmt = inc
    mock.balance_sheet = bs
    mock.cashflow = cf
    return mock


def test_health_presets_and_search() -> None:
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"

    presets = client.get("/api/presets").json()
    assert any(p["id"] == "nifty-bluechip" for p in presets)

    search = client.get("/api/search?q=reliance").json()
    assert search[0]["symbol"] == "RELIANCE"


def test_analyze_multiyear_history_and_contributions() -> None:
    clear_cache()
    with patch("app.fetcher.yf.Ticker", return_value=_mock_yf_ticker()):
        res = client.get("/api/analyze/MOCKTECH")
    assert res.status_code == 200
    body = res.json()
    assert body["selected"]["company"]["symbol"] == "MOCKTECH.NS"
    assert len(body["history"]) == 2
    assert len(body["trend"]) == 2
    assert body["trend"][0]["short_label"] == "FY2025"
    assert body["trend"][1]["short_label"] == "FY2026"

    # Algebraic sum of baseline (-2.48) + impact_vs_neutral must equal m_score_8
    selected = body["selected"]
    reconstructed = selected["neutral_baseline_8"] + sum(
        c["impact_vs_neutral"] for c in selected["components"]
    )
    assert reconstructed == pytest.approx(selected["m_score_8"], abs=1e-3)


def test_manual_calculation_and_csv_upload() -> None:
    manual_payload = {
        "symbol": "REDFLAG.NS",
        "name": "Aggressive India Corp",
        "currency": "INR Cr",
        "current_year": {
            "fiscal_year": "FY2025",
            "revenue": 1500,
            "cost_of_revenue": 1050,
            "receivables": 360,
            "current_assets": 450,
            "net_ppe": 460,
            "total_assets": 1400,
            "depreciation": 45,
            "sga_expense": 210,
            "current_liabilities": 300,
            "long_term_debt": 250,
            "net_income": 220,
            "operating_cash_flow": -30,
        },
        "prior_year": {
            "fiscal_year": "FY2024",
            "revenue": 1000,
            "cost_of_revenue": 600,
            "receivables": 100,
            "current_assets": 400,
            "net_ppe": 450,
            "total_assets": 1000,
            "depreciation": 60,
            "sga_expense": 140,
            "current_liabilities": 200,
            "long_term_debt": 150,
            "net_income": 100,
            "operating_cash_flow": 110,
        },
    }
    res = client.post("/api/manual", json=manual_payload)
    assert res.status_code == 200
    data = res.json()
    assert data["is_likely_manipulator"] is True
    assert data["risk_tier"] == "high"

    csv_res = client.post(
        "/api/upload-csv",
        files={"file": ("sample.csv", SAMPLE_CSV_CONTENT.encode("utf-8"), "text/csv")},
    )
    assert csv_res.status_code == 200
    csv_body = csv_res.json()
    assert csv_body["summary"]["total"] == 2
    assert csv_body["summary"]["high_risk"] == 1
    assert csv_body["summary"]["low_risk"] == 1


def test_partial_name_search_and_auto_resolution() -> None:
    clear_cache()
    mock_search = MagicMock()
    mock_search.quotes = [
        {
            "symbol": "KAYNES.NS",
            "quoteType": "EQUITY",
            "shortname": "KAYNES TECHNOLOGY INDIA",
            "sector": "Technology",
        },
        {
            "symbol": "KAYNES-FUT.BO",
            "quoteType": "FUTURE",
            "shortname": "KAYNES FUT",
        },
    ]

    with patch("app.presets.yf.Search", return_value=mock_search):
        res = client.get("/api/search?q=kaynes&exchange=NSE")
    assert res.status_code == 200
    items = res.json()
    assert len(items) == 1
    assert items[0]["symbol"] == "KAYNES"
    assert items[0]["exchange"] == "NSE"

    # Partial name passed directly to /api/analyze/ should auto-resolve when direct ticker is empty
    empty_ticker = MagicMock()
    empty_ticker.info = {}
    empty_ticker.income_stmt = pd.DataFrame()
    empty_ticker.balance_sheet = pd.DataFrame()
    empty_ticker.cashflow = pd.DataFrame()

    valid_ticker = _mock_yf_ticker()

    def _ticker_factory(sym: str) -> MagicMock:
        return valid_ticker if sym == "KAYNES.NS" else empty_ticker

    with patch("app.presets.yf.Search", return_value=mock_search), patch(
        "app.fetcher.yf.Ticker", side_effect=_ticker_factory
    ):
        analyze_res = client.get("/api/analyze/kaynes%20tech")
    assert analyze_res.status_code == 200
    assert analyze_res.json()["selected"]["company"]["symbol"] == "KAYNES.NS"

