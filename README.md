# Beneish India — Forensic Earnings Intelligence Web Platform

A polished, full-stack web application for computing and visualizing the **Beneish M-Score** (8-variable & 5-variable models) across Indian equities (**NSE & BSE**), built with **FastAPI**, **React + TypeScript**, **Tailwind CSS v4**, and **Recharts**.

## Highlights

- **Live Indian Equity Analyzer (NSE & BSE):** Instant autocomplete across 60+ major Indian stocks plus arbitrary NSE/BSE symbols and 6-digit BSE scrip codes (`500325`).
- **Interactive Forensic Dashboard:**
  - Custom semicircular **M-Score Risk Gauge** with `-2.22` (Watchlist) and `-1.78` (Red Flag) cutoffs.
  - **Multi-Year M-Score Trajectory Chart** with clickable Indian FY selector pills (`FY2026`, `FY2025`, `FY2024`).
  - **Factor Attribution Chart** breaking down how each ratio shifts the score away from the `-2.480` steady-state baseline.
  - **8 Forensic Ratio Cards** (`DSRI`, `GMI`, `AQI`, `SGI`, `DEPI`, `SGAI`, `LVGI`, `TATA`) benchmarked visually against Beneish (1999) Table 2 non-manipulator vs. manipulator means.
  - **Side-by-Side Indian Financials (₹ Crores)** with YoY `%` badges, Classic 1999 vs. Refined 2013 AQI toggle, and CSV/JSON export.
- **Sector & Custom Watchlist Screener:** Concurrently screen curated non-financial NIFTY baskets (`NIFTY Bluechip`, `NIFTY IT`, `NIFTY FMCG`, `NIFTY Pharma`, `NIFTY Auto`, `Infra & Metals`) or custom lists, filter by risk tier, sort columns, and click any row for a deep dive.
- **Manual Form & CSV Upload:** Enter custom 2-year ₹ Crore figures (with one-click Healthy & Red-Flag demo loaders) or upload Screener.in / Annual Report CSVs for unlisted Indian companies.
- **Indian Ind-AS Safeguards:** Automatic detection and warnings for Banks, NBFCs, and Insurance companies where Beneish M-Score does not apply.

---

## Quick Start

### One-Click Run (Production Build Served via FastAPI)

```powershell
cd C:\Users\karth\.gemini\antigravity\scratch\beneish-india-web
.\start.ps1
```

Then open **http://127.0.0.1:8000** in your browser.

### Development Mode (Hot Reload)

Terminal 1 (Backend):
```powershell
cd backend
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```

Terminal 2 (Frontend):
```powershell
cd frontend
npm run dev
```

Open **http://localhost:5173** (API requests proxy automatically to port `8000`).

---

## Running Backend Tests

```powershell
$env:PYTHONPATH = "backend"
.\backend\.venv\Scripts\pytest.exe backend\tests -v
```

## Disclaimer

The Beneish M-Score is a probabilistic forensic accounting screening tool for educational and research purposes only. It is not investment advice or proof of accounting fraud, and is not applicable to banks, NBFCs, or insurance firms.
