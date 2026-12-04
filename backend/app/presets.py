"""Curated Indian NSE/BSE presets, ticker normalizer, and searchable Indian stock directory."""

from __future__ import annotations

import json
import re
import time
from pathlib import Path
from typing import Optional

import yfinance as yf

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
    StockDirectoryItem(symbol="ETERNAL", name="Eternal Limited (formerly Zomato)", sector="Consumer Tech"),
    StockDirectoryItem(symbol="LAURUSLABS", name="Laurus Labs Limited", sector="Pharma"),
    StockDirectoryItem(symbol="POLYCAB", name="Polycab India Limited", sector="Industrials"),
    StockDirectoryItem(symbol="IRCTC", name="Indian Railway Catering & Tourism Corp", sector="Travel & Tourism"),
    StockDirectoryItem(symbol="MRF", name="MRF Limited", sector="Automobiles"),
]

# Common brand/short-name aliases used by Indian investors
COMMON_ALIASES: dict[str, str] = {
    "zomato": "ETERNAL",
    "hul": "HINDUNILVR",
    "hindustan unilever": "HINDUNILVR",
    "l&t": "LT",
    "larsen": "LT",
    "larsen and toubro": "LT",
    "dmart": "DMART",
    "d-mart": "DMART",
    "indigo": "INDIGO",
    "sun pharma": "SUNPHARMA",
    "dr reddy": "DRREDDY",
    "dr reddys": "DRREDDY",
    "asian paints": "ASIANPAINT",
    "mahindra": "M&M",
    "bajaj auto": "BAJAJ-AUTO",
    "laurus": "LAURUSLABS",
    "laurus labs": "LAURUSLABS",
    "tata motors": "TATAMOTORS",
    "tata steel": "TATASTEEL",
    "tata power": "TATAPOWER",
    "coal india": "COALINDIA",
    "airtel": "BHARTIARTL",
    "bharti airtel": "BHARTIARTL",
    "ultratech": "ULTRACEMCO",
    "nestle": "NESTLEIND",
    "divis": "DIVISLAB",
    "divi": "DIVISLAB",
    "pidilite": "PIDILITIND",
    "apollo": "APOLLOHOSP",
    "polycab": "POLYCAB",
}

_BSE_CODE_RE = re.compile(r"^\d{6}$")
_SEARCH_CACHE_TTL = 600  # 10 minutes
_SEARCH_CACHE: dict[tuple[str, str], tuple[float, list[StockDirectoryItem]]] = {}


# Pre-indexed full NSE equity master list (~2,600+ listed Indian equities) for sub-millisecond search
# Entry shape: (symbol, name, sym_lower, name_lower, sector, is_popular)
def _load_full_nse_index() -> tuple[list[tuple[str, str, str, str, str, bool]], set[str]]:
    curated_by_sym = {item.symbol.upper(): item for item in INDIAN_STOCK_DIRECTORY}
    entries: list[tuple[str, str, str, str, str, bool]] = []
    seen: set[str] = set()

    # Curated top bellwethers first (with sector metadata & popular priority)
    for item in INDIAN_STOCK_DIRECTORY:
        sym = item.symbol.upper()
        if sym in seen:
            continue
        seen.add(sym)
        entries.append((sym, item.name, sym.lower(), item.name.lower(), item.sector, True))

    data_path = Path(__file__).resolve().parent / "data" / "nse_equities.json"
    if data_path.is_file():
        try:
            raw_list = json.loads(data_path.read_text(encoding="utf-8"))
            for pair in raw_list:
                if not isinstance(pair, list) or len(pair) < 2:
                    continue
                sym = str(pair[0]).strip().upper()
                name = str(pair[1]).strip()
                if not sym or not name or sym in seen:
                    continue
                seen.add(sym)
                sector = curated_by_sym[sym].sector if sym in curated_by_sym else "NSE Equity"
                entries.append((sym, name, sym.lower(), name.lower(), sector, False))
        except Exception:
            pass

    return entries, seen


_ALL_NSE_ENTRIES, KNOWN_NSE_SYMBOLS = _load_full_nse_index()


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


def search_indian_stocks(
    query: str,
    limit: int = 10,
    exchange: str = "NSE",
) -> list[StockDirectoryItem]:
    """Sub-millisecond ranked search across all 2,600+ official NSE listed Indian companies."""
    q = query.strip().lower()
    exch = exchange.strip().upper() or "NSE"
    if not q:
        return [
            StockDirectoryItem(
                symbol=item.symbol,
                name=item.name,
                sector=item.sector,
                exchange=exch,
            )
            for item in INDIAN_STOCK_DIRECTORY[:limit]
        ]

    alias_target = COMMON_ALIASES.get(q)
    word_needle = f" {q}"
    scored: list[tuple[int, int, str, StockDirectoryItem]] = []

    for sym, name, sym_l, name_l, sector, is_popular in _ALL_NSE_ENTRIES:
        rank: Optional[int] = None
        if sym_l == q or (alias_target and sym == alias_target):
            rank = 0
        elif sym_l.startswith(q):
            rank = 1
        elif name_l.startswith(q):
            rank = 2
        elif word_needle in name_l:
            rank = 3
        elif q in sym_l or q in name_l:
            rank = 4
        elif is_popular and q in sector.lower():
            rank = 5

        if rank is not None:
            scored.append(
                (
                    rank,
                    0 if is_popular else 1,
                    sym,
                    StockDirectoryItem(symbol=sym, name=name, sector=sector, exchange=exch),
                )
            )

    scored.sort(key=lambda t: (t[0], t[1], len(t[2]), t[2]))
    return [item for _, _, _, item in scored[:limit]]


def _query_yfinance_indian_equities(
    query: str,
    preferred_exchange: str = "NSE",
    limit: int = 10,
) -> list[StockDirectoryItem]:
    """Fallback live Yahoo Finance search for BSE-only equities or tickers missing from NSE master."""
    pref = preferred_exchange.strip().upper()
    preferred_suffix = ".BO" if pref == "BSE" else ".NS"

    def _run_search(term: str) -> list[dict]:
        try:
            search = yf.Search(term, max_results=12)
            return list(search.quotes or [])
        except Exception:
            return []

    quotes = _run_search(query)
    indian_raw = [
        q
        for q in quotes
        if str(q.get("quoteType", "")).upper() == "EQUITY"
        and str(q.get("symbol", "")).upper().endswith((".NS", ".BO"))
    ]

    by_base: dict[str, StockDirectoryItem] = {}
    ordered = sorted(
        indian_raw,
        key=lambda q: 0 if str(q.get("symbol", "")).upper().endswith(preferred_suffix) else 1,
    )
    for q in ordered:
        full_sym = str(q.get("symbol", "")).upper()
        is_bse = full_sym.endswith(".BO")
        base_sym = full_sym[:-3] if full_sym.endswith((".NS", ".BO")) else full_sym
        if not base_sym or base_sym in by_base:
            continue
        name = str(q.get("longname") or q.get("shortname") or base_sym).strip()
        sector = str(q.get("sector") or q.get("industry") or "Indian Equity").strip()
        by_base[base_sym] = StockDirectoryItem(
            symbol=base_sym,
            name=name,
            sector=sector,
            exchange="BSE" if is_bse else "NSE",
        )
        if len(by_base) >= limit:
            break

    return list(by_base.values())


def search_indian_stocks_live(
    query: str,
    exchange: str = "NSE",
    limit: int = 10,
) -> list[StockDirectoryItem]:
    """Instant local search across all 2,600+ NSE stocks, falling back to live Yahoo only on misses."""
    q = query.strip()
    exch = exchange.strip().upper() or "NSE"
    if not q:
        return search_indian_stocks("", limit=limit, exchange=exch)

    # Instant (< 1ms) local lookup across the complete official NSE equity master list
    local_matches = search_indian_stocks(q, limit=limit, exchange=exch)
    if local_matches or len(q) < 3:
        return local_matches

    # Only hit network if not found in all 2,641 NSE stocks (e.g. BSE-only smallcap / scrip code)
    cache_key = (q.lower(), exch)
    now = time.time()
    cached = _SEARCH_CACHE.get(cache_key)
    if cached and (now - cached[0]) < _SEARCH_CACHE_TTL:
        return cached[1][:limit]

    live_term = COMMON_ALIASES.get(q.lower(), q)
    live_matches = _query_yfinance_indian_equities(live_term, preferred_exchange=exch, limit=limit)
    _SEARCH_CACHE[cache_key] = (now, live_matches)
    return live_matches[:limit]


def resolve_indian_symbol(
    raw_query: str,
    default_exchange: str = "NSE",
) -> Optional[tuple[str, str]]:
    """Resolve a partial company name or alias (e.g. 'laurus', 'zomato') instantly to an Indian ticker."""
    q = raw_query.strip()
    if not q:
        return None

    exch = default_exchange.strip().upper() or "NSE"
    suffix = ".BO" if exch == "BSE" else ".NS"

    alias = COMMON_ALIASES.get(q.lower())
    if alias:
        return f"{alias}{suffix}", exch

    # Check our instant 2,600+ official NSE equity master index first (zero network latency!)
    local = search_indian_stocks(q, limit=1, exchange=exch)
    if local:
        return f"{local[0].symbol}{suffix}", exch

    # Fallback to live Yahoo Finance search only for BSE-only or unlisted-in-NSE names
    live = _query_yfinance_indian_equities(q, preferred_exchange=exch, limit=3)
    if live:
        best = live[0]
        best_suffix = ".BO" if best.exchange == "BSE" else ".NS"
        return f"{best.symbol}{best_suffix}", best.exchange

    return None


def get_preset_tickers(preset_id: str) -> list[str]:
    key = preset_id.strip().lower()
    if key not in PRESETS:
        available = ", ".join(sorted(PRESETS.keys()))
        raise ValueError(f"Unknown preset '{preset_id}'. Available: {available}")
    return list(PRESETS[key].tickers)
