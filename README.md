# beneish / india — Forensic Earnings Intelligence (NSE & BSE)

A full-stack web terminal for computing and visualizing the **Beneish M-Score** (8-variable & 5-variable models) across Indian equities (**NSE & BSE**), built with **FastAPI**, **React + TypeScript**, **Tailwind CSS v4**, and **Recharts**.

## Features

- **Instant Search Across 2,600+ Indian Equities:** Pre-indexed official NSE master list (~1.5 ms in-memory search) with partial-name resolution (`laurus` → `LAURUSLABS.NS`, `suzlon` → `SUZLON.NS`, `zomato` → `ETERNAL.NS`) and live BSE fallback.
- **Forensic Bento Dashboard:**
  - Semicircular **M-Score Risk Gauge** with `-2.22` (Watchlist) and `-1.78` (Red Flag) cutoffs.
  - **Multi-Year Historical M-Score Trajectory** with clickable Indian FY pills (`FY2026`, `FY2025`, `FY2024`).
  - **Factor Attribution Chart** breaking down each index's exact algebraic shift from the `-2.480` neutral baseline.
  - **8 Forensic Ratio Cards** (`DSRI`, `GMI`, `AQI`, `SGI`, `DEPI`, `SGAI`, `LVGI`, `TATA`) benchmarked visually against Beneish (1999) Table 2 non-manipulator vs. manipulator means.
  - **Side-by-Side Indian Financials (₹ Crores)** with YoY `%` badges, Classic 1999 vs. Refined 2013 AQI toggle, and CSV/JSON export.
- **Sector & Watchlist Screener:** Concurrently screen curated non-financial NIFTY cohorts (`NIFTY Bluechip`, `NIFTY IT`, `NIFTY FMCG`, `NIFTY Pharma`, `NIFTY Auto`, `Infra & Metals`) or custom lists, filter by risk tier, sort columns, and click any row for a full deep dive.
- **Manual Form & CSV Upload:** Enter custom 2-year ₹ Crore figures (with one-click Healthy & Red-Flag demo loaders) or upload Screener.in / Annual Report CSVs for unlisted Indian companies.
- **Indian Ind-AS Safeguards:** Automatic detection and warnings for Banks, NBFCs, and Insurance firms where the Beneish M-Score does not apply.

---

## Prerequisites

- **Python 3.10+**
- **Node.js 20+** and `npm`

---

## Quick Start

### 1. Clone the repository

```bash
git clone https://github.com/karth220/beneish-india-web.git
cd beneish-india-web
```

### 2. Run on Windows (One-Click Script)

```powershell
.\start.ps1
```

This automatically creates `backend/.venv`, installs Python and frontend dependencies on first run, builds the React production bundle, and starts the app at **http://127.0.0.1:8000**.

### 3. Manual Setup (macOS / Linux / Windows)

```bash
# Backend setup
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows PowerShell: .\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

# Frontend production build
cd ../frontend
npm install
npm run build

# Start unified server (API + Frontend)
cd ../backend
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Open **http://127.0.0.1:8000** in your browser.

---

## Development Mode (Hot Reload)

Terminal 1 (FastAPI Backend):
```bash
cd backend
# activate .venv first
uvicorn app.main:app --reload --port 8000
```

Terminal 2 (Vite Frontend):
```bash
cd frontend
npm run dev
```

Open **http://localhost:5173** (API requests proxy automatically to port `8000`).

---

## Running Backend Tests

```bash
cd backend
# activate .venv first
PYTHONPATH=. pytest tests -v
```

## Disclaimer

The Beneish M-Score is a probabilistic forensic accounting screening tool for educational and research use only. It is not investment advice or proof of fraud, and is not applicable to banks, NBFCs, or insurance companies.

## License

MIT License — see [LICENSE](LICENSE).
