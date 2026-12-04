import { useEffect, useRef, useState } from "react";
import { ArrowRight, Loader2, Search } from "lucide-react";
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
  "RELIANCE",
  "TCS",
  "INFY",
  "LAURUSLABS",
  "SUZLON",
  "POLYCAB",
  "TITAN",
  "ITC",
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
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialSymbol) {
      setQuery(initialSymbol.replace(/\.(NS|BO)$/i, ""));
    }
  }, [initialSymbol]);

  // Global Cmd/Ctrl+K or '/' shortcut to focus command search
  useEffect(() => {
    function onGlobalKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      } else if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let spinnerTimer: ReturnType<typeof setTimeout> | null = null;
    const debounce = setTimeout(() => {
      // Only show spinner if search actually takes >180ms (e.g. BSE-only live fallback)
      spinnerTimer = setTimeout(() => setSearching(true), 180);
      searchStocks(query, exchange, 8, controller.signal)
        .then((items) => {
          setSuggestions(items);
        })
        .catch((err) => {
          if (err?.name !== "AbortError") setSuggestions([]);
        })
        .finally(() => {
          if (spinnerTimer) clearTimeout(spinnerTimer);
          setSearching(false);
        });
    }, 50);
    return () => {
      clearTimeout(debounce);
      if (spinnerTimer) clearTimeout(spinnerTimer);
      controller.abort();
      setSearching(false);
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
      className={`border-b border-white/[0.06] transition-all ${
        compact ? "bg-[#090C13]/90 py-4" : "obsidian-hero py-20 sm:py-28"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {!compact && (
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-numeric mb-5 inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 py-1 text-[11px] font-medium tracking-wide text-slate-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              BENEISH 1999 · 8-VAR &amp; 5-VAR · IND-AS
            </p>
            <h1 className="headline-gradient text-4xl font-semibold tracking-[-0.035em] sm:text-5xl lg:text-[56px] lg:leading-[1.06]">
              Forensic earnings clarity for Indian equities.
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-slate-400">
              Compute the Beneish M-Score, inspect factor attribution, and trace multi-year
              accounting quality across every NSE &amp; BSE company.
            </p>
          </div>
        )}

        {/* Spotlight Command Input */}
        <div
          ref={containerRef}
          className={`relative mx-auto ${compact ? "max-w-4xl" : "mt-10 max-w-2xl"}`}
        >
          <div className="flex flex-col gap-2 rounded-2xl border border-white/[0.11] bg-[#0D111A]/95 p-1.5 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.85)] ring-1 ring-white/[0.03] transition-all focus-within:border-white/25 focus-within:ring-4 focus-within:ring-emerald-500/10 sm:flex-row sm:items-center">
            {/* Exchange Pill Switch */}
            <div className="flex shrink-0 items-center rounded-xl bg-white/[0.04] p-0.5 ring-1 ring-white/[0.05]">
              {(["NSE", "BSE"] as const).map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => onExchangeChange(ex)}
                  className={`font-numeric rounded-[10px] px-2.5 py-1.5 text-[11px] font-semibold transition-all ${
                    exchange === ex
                      ? "bg-white/[0.12] text-white"
                      : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  {ex}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="relative flex flex-1 items-center">
              <Search className="pointer-events-none ml-2 h-4 w-4 shrink-0 text-slate-500" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setOpen(true);
                  setHighlightIdx(-1);
                }}
                onFocus={() => setOpen(true)}
                onKeyDown={handleKeyDown}
                placeholder="Search any NSE/BSE stock or name (e.g. laurus, suzlon, reliance)…"
                className="w-full bg-transparent px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none"
                aria-label="Search Indian stock symbol or company name"
              />
              {!query && (
                <kbd className="font-numeric mr-2 hidden rounded-md border border-white/[0.09] bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-slate-500 sm:inline-block">
                  ⌘K
                </kbd>
              )}
            </div>

            {/* Pure White Contrast Primary Button */}
            <button
              type="button"
              disabled={loading || !query.trim()}
              onClick={() => submit()}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2 text-[13px] font-semibold text-[#07090E] transition-all hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {loading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Analyzing</span>
                </>
              ) : (
                <>
                  <span>Analyze</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>

          {/* Frosted Obsidian Autocomplete Menu */}
          {open && (suggestions.length > 0 || searching) && (
            <div className="absolute right-0 left-0 z-50 mt-2 overflow-hidden rounded-2xl border border-white/[0.11] bg-[#0C1018]/98 shadow-2xl shadow-black/80 backdrop-blur-xl">
              <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-2 text-[10px] font-semibold tracking-widest text-slate-500 uppercase">
                <span>NSE &amp; BSE Equities</span>
                {searching && (
                  <span className="inline-flex items-center gap-1.5 font-normal normal-case tracking-normal text-emerald-400">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Searching…
                  </span>
                )}
              </div>
              {suggestions.length > 0 ? (
                <ul className="max-h-72 divide-y divide-white/[0.04] overflow-y-auto">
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
                            highlighted ? "bg-white/[0.07]" : "hover:bg-white/[0.04]"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="font-numeric shrink-0 text-xs font-semibold text-white">
                              {item.symbol}
                            </span>
                            <span className="font-numeric shrink-0 rounded border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 text-[9px] font-semibold text-slate-400">
                              {item.exchange}
                            </span>
                            <span className="truncate text-xs text-slate-400">{item.name}</span>
                          </div>
                          <span className="ml-3 shrink-0 text-[11px] text-slate-500">
                            {item.sector}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="px-4 py-4 text-center text-xs text-slate-500">
                  Searching Indian listings for &ldquo;{query}&rdquo;…
                </div>
              )}
            </div>
          )}

          {/* Minimal Terminal Ticker Chips */}
          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-1.5">
            {QUICK_PICKS.map((sym) => (
              <button
                key={sym}
                type="button"
                disabled={loading}
                onClick={() => {
                  setQuery(sym);
                  submit(sym);
                }}
                className="font-numeric rounded-lg border border-white/[0.06] bg-white/[0.025] px-2.5 py-1 text-[11px] font-medium text-slate-400 transition-all hover:border-white/20 hover:bg-white/[0.07] hover:text-white disabled:opacity-40"
              >
                {sym}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
