import type { ComponentDetail } from "../types";

interface ComponentGridProps {
  components: ComponentDetail[];
}

export function ComponentGrid({ components }: ComponentGridProps) {
  return (
    <section>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <span className="font-numeric text-[10px] font-semibold tracking-widest text-slate-500 uppercase">
            Forensic Signals
          </span>
          <h3 className="mt-0.5 text-lg font-semibold tracking-tight text-white">
            Eight-Variable Breakdown
          </h3>
        </div>
        <p className="text-xs text-slate-500">
          Benchmarks from Beneish (1999) Table 2: Non-Manipulator vs. Manipulator means.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {components.map((item) => {
          const isTata = item.name === "TATA";
          const displayVal = isTata ? item.value.toFixed(4) : item.value.toFixed(3);
          const impactSign = item.impact_vs_neutral >= 0 ? "+" : "";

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
              className={`slick-card slick-card-hover relative flex flex-col justify-between overflow-hidden rounded-2xl p-5 ${
                item.red_flag ? "border-rose-500/25" : ""
              }`}
            >
              {/* Subtle top hairline accent for flagged cards */}
              {item.red_flag && (
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-rose-500/70 to-transparent" />
              )}

              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-numeric text-xs font-bold tracking-wide text-white">
                        {item.name}
                      </span>
                      <span className="font-numeric text-[10px] text-slate-500">
                        ×{item.coefficient > 0 ? `+${item.coefficient}` : item.coefficient}
                      </span>
                    </div>
                    <h4 className="mt-0.5 text-[11px] font-medium text-slate-400">
                      {item.full_name}
                    </h4>
                  </div>

                  {item.imputed ? (
                    <span className="font-numeric inline-flex items-center gap-1 rounded-md border border-amber-500/25 bg-amber-500/10 px-1.5 py-0.5 text-[9px] font-semibold text-amber-300">
                      IMPUTED
                    </span>
                  ) : item.red_flag ? (
                    <span className="font-numeric inline-flex items-center gap-1 rounded-md border border-rose-500/25 bg-rose-500/10 px-1.5 py-0.5 text-[9px] font-semibold text-rose-300">
                      FLAG
                    </span>
                  ) : (
                    <span className="font-numeric inline-flex items-center gap-1 rounded-md border border-emerald-500/20 bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-300">
                      OK
                    </span>
                  )}
                </div>

                {/* Numeric Readout + Weighted Impact */}
                <div className="mt-4 flex items-baseline justify-between">
                  <span
                    className={`font-numeric text-2xl font-bold tracking-tight ${
                      item.red_flag
                        ? "text-rose-400"
                        : item.imputed
                        ? "text-amber-300"
                        : "text-white"
                    }`}
                  >
                    {displayVal}
                  </span>
                  <span
                    className={`font-numeric rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                      item.impact_vs_neutral > 0.005
                        ? "bg-rose-500/12 text-rose-300"
                        : item.impact_vs_neutral < -0.005
                        ? "bg-emerald-500/12 text-emerald-300"
                        : "bg-white/[0.04] text-slate-500"
                    }`}
                  >
                    {impactSign}
                    {item.impact_vs_neutral.toFixed(3)}
                  </span>
                </div>

                {/* Benchmark Progress Track */}
                <div className="mt-4">
                  <div className="relative h-1.5 w-full rounded-full bg-white/[0.07]">
                    <div
                      className={`h-full rounded-full transition-all ${
                        item.red_flag ? "bg-rose-400" : "bg-emerald-400"
                      }`}
                      style={{ width: `${valPct}%` }}
                    />
                    <div
                      title={`Non-Manipulator Mean: ${item.non_manipulator_mean}`}
                      className="absolute -top-1 h-3.5 w-[1.5px] bg-slate-400"
                      style={{ left: `${nonManipPct}%` }}
                    />
                    <div
                      title={`Manipulator Mean: ${item.manipulator_mean}`}
                      className="absolute -top-1 h-3.5 w-[1.5px] bg-rose-400"
                      style={{ left: `${manipPct}%` }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500">
                    <span>
                      Clean{" "}
                      <strong className="font-numeric font-medium text-slate-300">
                        {item.non_manipulator_mean.toFixed(3)}
                      </strong>
                    </span>
                    <span>
                      Manip{" "}
                      <strong className="font-numeric font-medium text-rose-400">
                        {item.manipulator_mean.toFixed(3)}
                      </strong>
                    </span>
                  </div>
                </div>
              </div>

              <p className="mt-4 border-t border-white/[0.05] pt-3 text-[11px] leading-relaxed text-slate-400">
                {item.interpretation}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
