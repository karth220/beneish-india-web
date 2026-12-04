"""FastAPI application for the Beneish M-Score India web platform."""

from __future__ import annotations

from pathlib import Path

from fastapi import FastAPI, File, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, PlainTextResponse
from fastapi.staticfiles import StaticFiles

from app import __version__
from app.calculator import calculate_beneish_m_score
from app.fetcher import FinancialDataError, batch_screen_companies, fetch_company_report
from app.io_utils import SAMPLE_CSV_CONTENT, parse_csv_text
from app.models import (
    BatchErrorItem,
    BatchRequest,
    BatchResponse,
    BeneishAnalysis,
    CompanyMetadata,
    CompanyReportResponse,
    ManualAnalysisRequest,
    PresetInfo,
    StockDirectoryItem,
)
from app.presets import PRESETS, get_preset_tickers, search_indian_stocks_live

app = FastAPI(
    title="Beneish M-Score India API",
    description="Forensic earnings manipulation analysis for Indian listed & unlisted companies (NSE/BSE).",
    version=__version__,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _summarize_batch(results: list[BeneishAnalysis]) -> dict[str, int]:
    return {
        "total": len(results),
        "high_risk": sum(1 for r in results if r.risk_tier == "high"),
        "watchlist": sum(1 for r in results if r.risk_tier == "watch"),
        "low_risk": sum(1 for r in results if r.risk_tier == "low"),
    }


@app.get("/api/health")
def health_check() -> dict[str, str]:
    return {"status": "ok", "version": __version__}


@app.get("/api/presets", response_model=list[PresetInfo])
def list_presets() -> list[PresetInfo]:
    return list(PRESETS.values())


@app.get("/api/search", response_model=list[StockDirectoryItem])
def search_stocks(
    q: str = Query(default="", description="Search Indian NSE/BSE tickers or partial company names"),
    exchange: str = Query(default="NSE", pattern="^(NSE|BSE|nse|bse)$"),
    limit: int = Query(default=10, ge=1, le=25),
) -> list[StockDirectoryItem]:
    return search_indian_stocks_live(q, exchange=exchange.upper(), limit=limit)


@app.get("/api/analyze/{symbol}", response_model=CompanyReportResponse)
def analyze_company(
    symbol: str,
    exchange: str = Query(default="NSE", pattern="^(NSE|BSE|nse|bse)$"),
    year_offset: int = Query(default=0, ge=0, le=5),
    classic_aqi: bool = Query(default=False),
) -> CompanyReportResponse:
    try:
        return fetch_company_report(
            symbol,
            exchange=exchange.upper(),
            year_offset=year_offset,
            classic_aqi=classic_aqi,
        )
    except (FinancialDataError, ValueError) as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Unexpected error fetching {symbol}: {exc}") from exc


@app.post("/api/batch", response_model=BatchResponse)
def run_batch_screen(payload: BatchRequest) -> BatchResponse:
    tickers: list[str] = []
    if payload.preset:
        try:
            tickers.extend(get_preset_tickers(payload.preset))
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

    tickers.extend(payload.symbols)
    if not tickers:
        raise HTTPException(status_code=400, detail="Provide at least one symbol or preset.")

    if len(tickers) > 25:
        raise HTTPException(status_code=400, detail="Maximum 25 companies per batch screen.")

    results, errors = batch_screen_companies(
        tickers,
        exchange=payload.exchange,
        year_offset=payload.year_offset,
        classic_aqi=payload.classic_aqi,
    )
    return BatchResponse(
        results=results,
        errors=[BatchErrorItem(symbol=sym, error=err) for sym, err in errors],
        summary=_summarize_batch(results),
    )


@app.post("/api/manual", response_model=BeneishAnalysis)
def calculate_manual(payload: ManualAnalysisRequest) -> BeneishAnalysis:
    meta = CompanyMetadata(
        symbol=payload.symbol.strip() or "CUSTOM.NS",
        name=payload.name.strip() or "Custom Indian Company",
        exchange=payload.exchange.strip() or "NSE",
        sector=payload.sector,
        industry=payload.industry,
        currency=payload.currency or "INR Cr",
        source="manual",
    )
    try:
        return calculate_beneish_m_score(
            meta,
            payload.current_year,
            payload.prior_year,
            include_lt_investments_in_aqi=not payload.classic_aqi,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@app.post("/api/upload-csv", response_model=BatchResponse)
async def upload_csv(
    file: UploadFile = File(...),
    classic_aqi: bool = Query(default=False),
) -> BatchResponse:
    raw_bytes = await file.read()
    try:
        csv_text = raw_bytes.decode("utf-8-sig")
    except UnicodeDecodeError:
        csv_text = raw_bytes.decode("latin-1")

    try:
        pairs = parse_csv_text(csv_text, source_name=file.filename or "upload.csv")
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    results: list[BeneishAnalysis] = []
    errors: list[BatchErrorItem] = []
    for meta, cur_fy, prev_fy in pairs:
        try:
            results.append(
                calculate_beneish_m_score(
                    meta,
                    cur_fy,
                    prev_fy,
                    include_lt_investments_in_aqi=not classic_aqi,
                )
            )
        except Exception as exc:
            errors.append(BatchErrorItem(symbol=meta.symbol, error=str(exc)))

    results.sort(key=lambda r: r.m_score_8, reverse=True)
    return BatchResponse(results=results, errors=errors, summary=_summarize_batch(results))


@app.get("/api/sample-csv")
def download_sample_csv() -> PlainTextResponse:
    return PlainTextResponse(
        content=SAMPLE_CSV_CONTENT,
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="sample_indian_financials.csv"'},
    )


# Serve production React SPA when frontend/dist exists
_FRONTEND_DIST = Path(__file__).resolve().parents[2] / "frontend" / "dist"
if _FRONTEND_DIST.is_dir():
    _ASSETS_DIR = _FRONTEND_DIST / "assets"
    if _ASSETS_DIR.is_dir():
        app.mount("/assets", StaticFiles(directory=_ASSETS_DIR), name="assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    def serve_spa(full_path: str) -> FileResponse:
        candidate = (_FRONTEND_DIST / full_path).resolve()
        if full_path and candidate.is_file() and _FRONTEND_DIST in candidate.parents:
            return FileResponse(candidate)
        return FileResponse(_FRONTEND_DIST / "index.html")
