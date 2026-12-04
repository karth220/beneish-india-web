import type { ActiveTab } from "../types";

interface NavbarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onLogoClick: () => void;
}

const NAV_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: "analyzer", label: "Analyzer" },
  { id: "screener", label: "Screener" },
  { id: "manual", label: "Manual & CSV" },
  { id: "methodology", label: "Model" },
];

export function Navbar({ activeTab, onSelectTab, onLogoClick }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#07090E]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Bespoke Minimalist Monogram + Wordmark */}
        <button
          type="button"
          onClick={onLogoClick}
          className="group flex items-center gap-2.5 text-left focus:outline-none"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] transition-colors group-hover:border-white/25 group-hover:bg-white/[0.08]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-3.5 w-3.5 text-white"
              aria-hidden="true"
            >
              <path
                d="M3.5 17.5V6.5L8.75 13L14 6.5V17.5"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="19.5" cy="16.5" r="2.1" fill="#34d399" />
            </svg>
          </span>
          <span className="flex items-baseline gap-1.5 text-[14px] tracking-tight">
            <span className="font-semibold text-white">beneish</span>
            <span className="font-numeric text-xs text-slate-600">/</span>
            <span className="font-numeric text-xs font-medium text-slate-400 transition-colors group-hover:text-slate-200">
              india
            </span>
          </span>
        </button>

        {/* Razor-Clean Center Navigation */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map(({ id, label }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className={`relative rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                  active
                    ? "bg-white/[0.08] text-white"
                    : "text-slate-400 hover:bg-white/[0.03] hover:text-slate-200"
                }`}
              >
                {label}
              </button>
            );
          })}
        </nav>

        {/* Minimal Market Status Indicator */}
        <div className="hidden items-center gap-2 text-[11px] font-medium text-slate-400 sm:flex">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          <span className="font-numeric tracking-wide text-slate-400">NSE · BSE</span>
        </div>
      </div>

      {/* Mobile Nav Strip */}
      <div className="flex items-center gap-1 overflow-x-auto border-t border-white/[0.05] px-3 py-2 md:hidden">
        {NAV_ITEMS.map(({ id, label }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? "bg-white text-[#07090E]"
                  : "text-slate-400 hover:bg-white/[0.05] hover:text-slate-200"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </header>
  );
}
