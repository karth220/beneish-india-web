"""Curated Indian NSE/BSE presets, ticker normalizer, and searchable Indian stock directory."""

from __future__ import annotations

import re

from app.models import PresetInfo, StockDirectoryItem

PRESETS: dict[str, PresetInfo] = {
    "nifty-bluechip": PresetInfo(
        id="nifty-bluechip",
        label="NIFTY Bluechip (10)",
        description="10 major non-financial NIFTY 50 bellwethers across energy, IT, FMCG, telecom, and pharma",
        tickers=[
            "RELIANCE.NS",
            "TCS.NS",
            "INFY.NS",
            "HINDUNILVR.NS",
            "ITC.NS",
            "LT.NS",
            "BHARTIARTL.NS",
            "ASIANPAINT.NS",
            "SUNPHARMA.NS",
            "TITAN.NS",
        ],
    ),
    "nifty-it": PresetInfo(
        id="nifty-it",
        label="NIFTY IT (6)",
        description="India's largest IT services & software exporters",
        tickers=[
            "TCS.NS",
            "INFY.NS",
            "HCLTECH.NS",
            "WIPRO.NS",
            "TECHM.NS",
            "LTIM.NS",
        ],
    ),
    "nifty-fmcg": PresetInfo(
        id="nifty-fmcg",
        label="NIFTY FMCG (7)",
        description="Leading Indian consumer staples & packaged goods companies",
        tickers=[
            "HINDUNILVR.NS",
            "ITC.NS",
            "NESTLEIND.NS",
            "BRITANNIA.NS",
            "DABUR.NS",
            "MARICO.NS",
            "GODREJCP.NS",
        ],
    ),
    "nifty-pharma": PresetInfo(
        id="nifty-pharma",
        label="NIFTY Pharma (6)",
        description="Major Indian pharmaceutical & API manufacturers",
        tickers=[
            "SUNPHARMA.NS",
            "DRREDDY.NS",
            "CIPLA.NS",
            "DIVISLAB.NS",
            "LUPIN.NS",
            "AUROPHARMA.NS",
        ],
    ),
    "nifty-auto": PresetInfo(
        id="nifty-auto",
        label="NIFTY Auto (6)",
        description="Leading Indian passenger & two-wheeler automobile manufacturers",
        tickers=[
            "MARUTI.NS",
            "M&M.NS",
            "BAJAJ-AUTO.NS",
            "EICHERMOT.NS",
            "HEROMOTOCO.NS",
            "TVSMOTOR.NS",
        ],
    ),
    "nifty-infra-metals": PresetInfo(
        id="nifty-infra-metals",
        label="Infra & Metals (6)",
        description="Major Indian capital goods, cement, metals, and power companies",
        tickers=[
            "LT.NS",
            "ULTRACEMCO.NS",
            "TATASTEEL.NS",
            "HINDALCO.NS",
            "JSWSTEEL.NS",
            "NTPC.NS",
        ],
    ),
}

INDIAN_STOCK_DIRECTORY: list[StockDirectoryItem] = [
    StockDirectoryItem(symbol="RELIANCE", name="Reliance Industries Limited", sector="Energy"),
    StockDirectoryItem(symbol="TCS", name="Tata Consultancy Services Limited", sector="IT Services"),
    StockDirectoryItem(symbol="INFY", name="Infosys Limited", sector="IT Services"),
    StockDirectoryItem(symbol="HINDUNILVR", name="Hindustan Unilever Limited", sector="FMCG"),
    StockDirectoryItem(symbol="ITC", name="ITC Limited", sector="FMCG"),
    StockDirectoryItem(symbol="BHARTIARTL", name="Bharti Airtel Limited", sector="Telecom"),
    StockDirectoryItem(symbol="LT", name="Larsen & Toubro Limited", sector="Infrastructure"),
    StockDirectoryItem(symbol="HCLTECH", name="HCL Technologies Limited", sector="IT Services"),
    StockDirectoryItem(symbol="SUNPHARMA", name="Sun Pharmaceutical Industries", sector="Pharma"),
    StockDirectoryItem(symbol="MARUTI", name="Maruti Suzuki India Limited", sector="Automobiles"),
    StockDirectoryItem(symbol="M&M", name="Mahindra & Mahindra Limited", sector="Automobiles"),
    StockDirectoryItem(symbol="TITAN", name="Titan Company Limited", sector="Consumer Discretionary"),
    StockDirectoryItem(symbol="ULTRACEMCO", name="UltraTech Cement Limited", sector="Cement"),
    StockDirectoryItem(symbol="ASIANPAINT", name="Asian Paints Limited", sector="Consumer Discretionary"),
    StockDirectoryItem(symbol="NTPC", name="NTPC Limited", sector="Power & Utilities"),
    StockDirectoryItem(symbol="ONGC", name="Oil and Natural Gas Corporation", sector="Energy"),
    StockDirectoryItem(symbol="POWERGRID", name="Power Grid Corporation of India", sector="Power & Utilities"),
    StockDirectoryItem(symbol="WIPRO", name="Wipro Limited", sector="IT Services"),
    StockDirectoryItem(symbol="TECHM", name="Tech Mahindra Limited", sector="IT Services"),
    StockDirectoryItem(symbol="LTIM", name="LTIMindtree Limited", sector="IT Services"),
    StockDirectoryItem(symbol="NESTLEIND", name="Nestle India Limited", sector="FMCG"),
    StockDirectoryItem(symbol="BRITANNIA", name="Britannia Industries Limited", sector="FMCG"),
    StockDirectoryItem(symbol="DABUR", name="Dabur India Limited", sector="FMCG"),
    StockDirectoryItem(symbol="MARICO", name="Marico Limited", sector="FMCG"),
    StockDirectoryItem(symbol="GODREJCP", name="Godrej Consumer Products", sector="FMCG"),
    StockDirectoryItem(symbol="TATACONSUM", name="Tata Consumer Products Limited", sector="FMCG"),
    StockDirectoryItem(symbol="DRREDDY", name="Dr. Reddy's Laboratories", sector="Pharma"),
    StockDirectoryItem(symbol="CIPLA", name="Cipla Limited", sector="Pharma"),
    StockDirectoryItem(symbol="DIVISLAB", name="Divi's Laboratories Limited", sector="Pharma"),
    StockDirectoryItem(symbol="LUPIN", name="Lupin Limited", sector="Pharma"),
    StockDirectoryItem(symbol="AUROPHARMA", name="Aurobindo Pharma Limited", sector="Pharma"),
    StockDirectoryItem(symbol="APOLLOHOSP", name="Apollo Hospitals Enterprise", sector="Healthcare"),
    StockDirectoryItem(symbol="BAJAJ-AUTO", name="Bajaj Auto Limited", sector="Automobiles"),
    StockDirectoryItem(symbol="EICHERMOT", name="Eicher Motors Limited", sector="Automobiles"),
    StockDirectoryItem(symbol="HEROMOTOCO", name="Hero MotoCorp Limited", sector="Automobiles"),
    StockDirectoryItem(symbol="TVSMOTOR", name="TVS Motor Company Limited", sector="Automobiles"),
    StockDirectoryItem(symbol="TATASTEEL", name="Tata Steel Limited", sector="Metals"),
    StockDirectoryItem(symbol="JSWSTEEL", name="JSW Steel Limited", sector="Metals"),
    StockDirectoryItem(symbol="HINDALCO", name="Hindalco Industries Limited", sector="Metals"),
    StockDirectoryItem(symbol="COALINDIA", name="Coal India Limited", sector="Metals & Mining"),
    StockDirectoryItem(symbol="ADANIENT", name="Adani Enterprises Limited", sector="Conglomerate"),
    StockDirectoryItem(symbol="ADANIPORTS", name="Adani Ports and SEZ Limited", sector="Infrastructure"),
    StockDirectoryItem(symbol="GRASIM", name="Grasim Industries Limited", sector="Materials"),
    StockDirectoryItem(symbol="PIDILITIND", name="Pidilite Industries Limited", sector="Chemicals"),
    StockDirectoryItem(symbol="SIEMENS", name="Siemens Limited", sector="Capital Goods"),
    StockDirectoryItem(symbol="ABB", name="ABB India Limited", sector="Capital Goods"),
    StockDirectoryItem(symbol="HAL", name="Hindustan Aeronautics Limited", sector="Aerospace & Defense"),
    StockDirectoryItem(symbol="BEL", name="Bharat Electronics Limited", sector="Aerospace & Defense"),
    StockDirectoryItem(symbol="TRENT", name="Trent Limited", sector="Retail"),
    StockDirectoryItem(symbol="DMART", name="Avenue Supermarts Limited (DMart)", sector="Retail"),
    StockDirectoryItem(symbol="INDIGO", name="InterGlobe Aviation (IndiGo)", sector="Aviation"),
    StockDirectoryItem(symbol="HAVELLS", name="Havells India Limited", sector="Consumer Durables"),
    StockDirectoryItem(symbol="DIXON", name="Dixon Technologies (India)", sector="Electronics Mfg"),
    StockDirectoryItem(symbol="PERSISTENT", name="Persistent Systems Limited", sector="IT Services"),
    StockDirectoryItem(symbol="COFORGE", name="Coforge Limited", sector="IT Services"),
    StockDirectoryItem(symbol="BPCL", name="Bharat Petroleum Corporation", sector="Energy"),
    StockDirectoryItem(symbol="IOC", name="Indian Oil Corporation Limited", sector="Energy"),
    StockDirectoryItem(symbol="GAIL", name="GAIL (India) Limited", sector="Energy"),
    StockDirectoryItem(symbol="TATAPOWER", name="Tata Power Company Limited", sector="Power & Utilities"),
    StockDirectoryItem(symbol="DLF", name="DLF Limited", sector="Real Estate"),
]

_BSE_CODE_RE = re.compile(r"^\d{6}$")


def normalize_indian_ticker(raw_symbol: str, default_exchange: str = "NSE") -> tuple[str, str]:
    """Normalize an Indian equity symbol into (yahoo_ticker, exchange)."""
    symbol = raw_symbol.strip().upper()
    if not symbol:
        raise ValueError("Ticker symbol cannot be empty.")

    if ":" in symbol:
        prefix, body = symbol.split(":", 1)
        prefix, body = prefix.strip(), body.strip()
        if prefix == "NSE":
            return f"{body}.NS", "NSE"
        if prefix == "BSE":
            return f"{body}.BO", "BSE"
        symbol = body

    if symbol.endswith(".NS"):
        return symbol, "NSE"
    if symbol.endswith(".BO"):
        return symbol, "BSE"
    if _BSE_CODE_RE.match(symbol):
        return f"{symbol}.BO", "BSE"

    exch = default_exchange.strip().upper()
    if exch == "BSE":
        return f"{symbol}.BO", "BSE"
    if exch == "NSE":
        return f"{symbol}.NS", "NSE"
    raise ValueError(f"Unsupported exchange '{default_exchange}'. Use 'NSE' or 'BSE'.")


def search_indian_stocks(query: str, limit: int = 10) -> list[StockDirectoryItem]:
    """Search the curated Indian NSE stock directory by ticker symbol, company name, or sector."""
    q = query.strip().lower()
    if not q:
        return INDIAN_STOCK_DIRECTORY[:limit]

    exact_prefix: list[StockDirectoryItem] = []
    contains: list[StockDirectoryItem] = []
    for item in INDIAN_STOCK_DIRECTORY:
        sym_l = item.symbol.lower()
        name_l = item.name.lower()
        sec_l = item.sector.lower()
        if sym_l.startswith(q) or name_l.startswith(q):
            exact_prefix.append(item)
        elif q in sym_l or q in name_l or q in sec_l:
            contains.append(item)
    return (exact_prefix + contains)[:limit]


def get_preset_tickers(preset_id: str) -> list[str]:
    key = preset_id.strip().lower()
    if key not in PRESETS:
        available = ", ".join(sorted(PRESETS.keys()))
        raise ValueError(f"Unknown preset '{preset_id}'. Available: {available}")
    return list(PRESETS[key].tickers)
