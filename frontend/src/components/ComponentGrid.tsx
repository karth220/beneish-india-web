import { AlertCircle, CheckCircle2, HelpCircle } from "lucide-react";
import type { ComponentDetail } from "../types";

interface ComponentGridProps {
  components: ComponentDetail[];
}

export function ComponentGrid({ components }: ComponentGridProps) {
  return (
    <section>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            Eight-Variable Forensic Signals
          </span>
          <h3 className="text-xl font-extrabold tracking-tight text-slate-900">
            Component Ratio Breakdown
          </h3>
        </div>
        <p className="text-xs text-slate-500">
          Benchmarks from Beneish (1999) Table 2: Non-Manipulator vs. Manipulator sample means.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {components.map((item) => {
          const isTata = item.name === "TATA";
          const displayVal = isTata ? item.value.toFixed(4) : item.value.toFixed(3);
          const impactSign = item.impact_vs_neutral >= 0 ? "+" : "";

          // Normalize visual bar position between [minRange, maxRange]
          const minRange = isTata ? -0.12 : 0.6;
          const maxRange = isTata ? 0.14 : 1.75;
          const toPct = (v: number) =>
            Math.max(0, Math.min(100, ((v - minRange) / (maxRange - minRange)) * 100));

          const valPct = toPct(item.value);
          const nonManipPct = toPct(item.non_manipulator_mean);
          const manipPct = toPct(item.manipulator_mean);

          return (
            <div
              key={item.name}
              className={`surface-card group relative flex flex-col justify-between rounded-2xl p-5 transition-all hover:-translate-y-0.5 hover:shadow-md ${
                item.red_flag ? "border-rose-200/90" : ""
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-numeric text-sm font-extrabold text-slate-900">
                        {item.name}
                      </span>
                      <span className="font-numeric text-[11px] font-medium text-slate-400">
                        × {item.coefficient > 0 ? `+${item.coefficient}` : item.coefficient}
                      </span>
                    </div>
                    <h4 className="mt-0.5 text-xs font-semibold text-slate-600">
                      {item.full_name}
                    </h4>
                  </div>

                  {item.imputed ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                      <HelpCircle className="h-3 w-3" />
                      IMPUTED
                    </span>
                  ) : item.red_flag ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                      <AlertCircle className="h-3 w-3" />
                      FLAG
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" />
                      OK
                    </span>
                  )}
                </div>

                {/* Big Metric + Weighted Delta */}
                <div className="mt-4 flex items-baseline justify-between">
                  <span
                    className={`font-numeric text-2xl font-extrabold tracking-tight ${
                      item.red_flag
                        ? "text-rose-700"
                        : item.imputed
                        ? "text-amber-700"
                        : "text-slate-900"
                    }`}
                  >
                    {displayVal}
                  </span>
                  <span
                    className={`font-numeric rounded-md px-1.5 py-0.5 text-[11px] font-bold ${
                      item.impact_vs_neutral > 0.005
                        ? "bg-rose-50 text-rose-700"
                        : item.impact_vs_neutral < -0.005
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {impactSign}
                    {item.impact_vs_neutral.toFixed(3)} pts
                  </span>
                </div>

                {/* Visual Benchmark Range Track */}
                <div className="mt-4">
                  <div className="relative h-2 w-full rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${
                        item.red_flag ? "bg-rose-500" : "bg-emerald-500"
                      }`}
                      style={{ width: `${valPct}%` }}
                    />
                    {/* Non-manipulator benchmark pin */}
                    <div
                      title={`Non-Manipulator Mean: ${item.non_manipulator_mean}`}
                      className="absolute -top-1 h-4 w-0.5 bg-slate-500"
                      style={{ left: `${nonManipPct}%` }}
                    />
                    {/* Manipulator benchmark pin */}
                    <div
                      title={`Manipulator Mean: ${item.manipulator_mean}`}
                      className="absolute -top-1 h-4 w-0.5 bg-rose-600"
                      style={{ left: `${manipPct}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[10px] font-medium text-slate-400">
                    <span>
                      Non-Manip:{" "}
                      <strong className="font-numeric text-slate-600">
                        {item.non_manipulator_mean.toFixed(3)}
                      </strong>
                    </span>
                    <span>
                      Manip:{" "}
                      <strong className="font-numeric text-rose-600">
                        {item.manipulator_mean.toFixed(3)}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                <p className="text-[11px] leading-relaxed text-slate-500">{item.interpretation}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
