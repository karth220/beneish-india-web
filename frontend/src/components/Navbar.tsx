import { Activity, BookOpen, Calculator, Layers, ShieldCheck } from "lucide-react";
import type { ActiveTab } from "../types";

interface NavbarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onLogoClick: () => void;
}

const NAV_ITEMS: { id: ActiveTab; label: string; icon: typeof Activity }[] = [
  { id: "analyzer", label: "Company Analyzer", icon: Activity },
  { id: "screener", label: "Sector Screener", icon: Layers },
  { id: "manual", label: "Manual & CSV", icon: Calculator },
  { id: "methodology", label: "Methodology", icon: BookOpen },
];

export function Navbar({ activeTab, onSelectTab, onLogoClick }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={onLogoClick}
          className="group flex items-center gap-3 text-left focus:outline-none"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-emerald-400 shadow-sm ring-1 ring-slate-900/10 transition-transform group-hover:scale-[1.03]">
            <ShieldCheck className="h-5 w-5" strokeWidth={2.2} />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[15px] font-extrabold tracking-tight text-slate-900">
                Beneish<span className="text-emerald-700">India</span>
              </span>
              <span className="hidden rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-emerald-800 uppercase ring-1 ring-emerald-200 sm:inline-block">
                M-Score
              </span>
            </div>
            <p className="text-[11px] font-medium text-slate-500">
              Forensic Earnings Intelligence
            </p>
          </div>
        </button>

        {/* Center Navigation Pills */}
        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1 rounded-xl border border-slate-200/90 bg-slate-100/75 p-1 md:flex"
        >
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200/80"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Icon className={`h-3.5 w-3.5 ${active ? "text-emerald-700" : "text-slate-400"}`} />
                {label}
              </button>
            );
          })}
        </nav>

        {/* Market Status Pill */}
        <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-semibold text-slate-600 lg:flex">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span>NSE · BSE</span>
          <span className="text-slate-300">|</span>
          <span className="text-slate-500">Ind-AS</span>
        </div>
      </div>

      {/* Mobile Bottom-Row Nav */}
      <div className="flex items-center gap-1 overflow-x-auto border-t border-slate-100 px-3 py-2 md:hidden">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          );
        })}
      </div>
    </header>
  );
}
