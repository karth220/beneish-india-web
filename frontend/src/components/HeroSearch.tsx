import { useEffect, useRef, useState } from "react";
import { ArrowRight, Building2, Loader2, Search, Sparkles } from "lucide-react";
import { searchStocks } from "../api";
import type { StockDirectoryItem } from "../types";

interface HeroSearchProps {
  compact: boolean;
  loading: boolean;
  initialSymbol?: string;
  exchange: "NSE" | "BSE";
  onExchangeChange: (exch: "NSE" | "BSE") => void;
  onAnalyze: (symbol: string, exchange: "NSE" | "BSE") => void;
}

const QUICK_PICKS = [
  { symbol: "RELIANCE", label: "Reliance" },
  { symbol: "TCS", label: "TCS" },
  { symbol: "INFY", label: "Infosys" },
  { symbol: "HINDUNILVR", label: "HUL" },
  { symbol: "ITC", label: "ITC" },
  { symbol: "TITAN", label: "Titan" },
  { symbol: "SUNPHARMA", label: "Sun Pharma" },
  { symbol: "LT", label: "L&T" },
];

export function HeroSearch({
  compact,
  loading,
  initialSymbol = "",
  exchange,
  onExchangeChange,
  onAnalyze,
}: HeroSearchProps) {
  const [query, setQuery] = useState(initialSymbol);
  const [suggestions, setSuggestions] = useState<StockDirectoryItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [open, setOpen] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialSymbol) {
      setQuery(initialSymbol.replace(/\.(NS|BO)$/i, ""));
    }
  }, [initialSymbol]);

  useEffect(() => {
    let active = true;
    setSearching(true);
    const timer = setTimeout(() => {
      searchStocks(query, exchange, 8)
        .then((items) => {
          if (active) setSuggestions(items);
        })
        .catch(() => {
          if (active) setSuggestions([]);
        })
        .finally(() => {
          if (active) setSearching(false);
        });
    }, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, exchange]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  function submit(sym?: string) {
    const target = (sym ?? query).trim();
    if (!target || loading) return;
    setOpen(false);
    setHighlightIdx(-1);
    onAnalyze(target, exchange);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open || suggestions.length === 0) {
      if (e.key === "Enter") {
        e.preventDefault();
        submit();
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightIdx((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightIdx((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (highlightIdx >= 0 && highlightIdx < suggestions.length) {
        const picked = suggestions[highlightIdx];
        setQuery(picked.symbol);
        submit(picked.symbol);
      } else {
        submit();
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <section
      className={`border-b border-slate-200/80 transition-all ${
        compact ? "bg-white py-5" : "hero-mesh py-14 sm:py-20"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {!compact && (
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-3.5 py-1 text-xs font-semibold text-emerald-800 shadow-xs">
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
              <span>Beneish (1999) 8-Variable &amp; 5-Variable Forensic Model · Indian Equities</span>
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
              Screen{" "}
              <span
                className="font-normal italic text-emerald-800"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                Earnings Quality
              </span>{" "}
              Across NSE &amp; BSE
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Instantly calculate the Beneish M-Score, decompose all eight accounting red-flag ratios,
              and track multi-year forensic trends in ₹ Crores for any listed Indian company.
            </p>
          </div>
        )}

        {/* Search Command Bar */}
        <div
          ref={containerRef}
          className={`relative mx-auto ${compact ? "max-w-4xl" : "mt-9 max-w-2xl"}`}
        >
          <div className="flex flex-col gap-2 rounded-2xl border border-slate-300/90 bg-white p-2 shadow-lg shadow-slate-900/[0.06] ring-4 ring-slate-900/[0.02] focus-within:border-emerald-600 focus-within:ring-emerald-600/10 sm:flex-row sm:items-center">
            {/* Exchange Toggle */}
            <div className="flex shrink-0 items-center rounded-xl bg-slate-100 p-1">
              {(["NSE", "BSE"] as const).map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => onExchangeChange(ex)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                    exchange === ex
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {ex}
                </button>
              ))}
            </div>

            {/* Text Input */}
            <div className="relative flex flex-1 items-center">
              <Search className="pointer-events-none ml-2 h-4 w-4 shrink-0 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setOpen(true);
                  setHighlightIdx(-1);
                }}
                onFocus={() => setOpen(true)}
                onKeyDown={handleKeyDown}
                placeholder="Search Indian ticker or company (e.g. RELIANCE, TCS, Titan, 500325)..."
                className="w-full bg-transparent px-3 py-2 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
                aria-label="Search Indian stock symbol or company name"
              />
            </div>

            {/* Analyze CTA */}
            <button
              type="button"
              disabled={loading || !query.trim()}
              onClick={() => submit()}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Analyzing…</span>
                </>
              ) : (
                <>
                  <span>Calculate M-Score</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>

          {/* Autocomplete Dropdown */}
          {open && (suggestions.length > 0 || searching) && (
            <div className="absolute right-0 left-0 z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10">
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-4 py-2 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                <span>All NSE &amp; BSE Indian Equities ({exchange})</span>
                {searching && (
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-medium normal-case text-emerald-700">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Searching live…
                  </span>
                )}
              </div>
              {suggestions.length > 0 ? (
                <ul className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
                  {suggestions.map((item, idx) => {
                    const highlighted = idx === highlightIdx;
                    return (
                      <li key={`${item.symbol}-${item.exchange}`}>
                        <button
                          type="button"
                          onClick={() => {
                            setQuery(item.symbol);
                            submit(item.symbol);
                          }}
                          className={`flex w-full items-center justify-between px-4 py-2.5 text-left transition-colors ${
                            highlighted ? "bg-emerald-50" : "hover:bg-slate-50"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                              <Building2 className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="font-numeric text-xs font-bold text-slate-900">
                                  {item.symbol}
                                </span>
                                <span className="rounded bg-emerald-50 px-1.5 py-0.2 text-[10px] font-bold text-emerald-800">
                                  {item.exchange}
                                </span>
                                <span className="truncate text-xs font-medium text-slate-600">
                                  {item.name}
                                </span>
                              </div>
                            </div>
                          </div>
                          <span className="ml-2 shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                            {item.sector}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="px-4 py-4 text-center text-xs text-slate-500">
                  Searching NSE &amp; BSE listings for &ldquo;{query}&rdquo;…
                </div>
              )}
            </div>
          )}

          {/* Quick-Try Chips */}
          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-1.5">
            <span className="mr-1 text-xs font-medium text-slate-400">Popular NSE:</span>
            {QUICK_PICKS.map((item) => (
              <button
                key={item.symbol}
                type="button"
                disabled={loading}
                onClick={() => {
                  setQuery(item.symbol);
                  submit(item.symbol);
                }}
                className="rounded-full border border-slate-200/90 bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-2xs transition-all hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900 disabled:opacity-50"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
