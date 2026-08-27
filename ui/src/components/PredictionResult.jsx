import {
  AlertTriangle,
  MapPinned,
  Loader2,
  BarChart3,
  TrendingUp,
  TrendingDown,
  MapPin,
  Palmtree,
} from 'lucide-react'

export default function PredictionResult({ status, result, error }) {
  const formatMillions = (value) =>
    `${(Number(value) / 1_000_000).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} M`

  return (
    <div className="soft-card relative flex min-h-[600px] flex-col overflow-hidden rounded-[28px] border border-[#d5e9ed] bg-gradient-to-br from-white via-[#f5fafc] to-[#e5f2f5] p-8 shadow-[0_12px_35px_rgba(20,90,100,.08)]">
      {/* Decorative background */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#75c9c2]/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-20 h-60 w-60 rounded-full bg-[#9bbfe0]/15 blur-3xl" />

      <Palmtree
        size={120}
        className="pointer-events-none absolute -right-8 -top-8 text-accent opacity-[0.06]"
      />

      <div className="relative flex h-full flex-col">

        <h3 className="font-display text-xl font-bold text-ink">
          Forecast Result
        </h3>

        <div className="mt-5 flex flex-1 flex-col items-center justify-center text-center">

          {/* IDLE */}
          {status === 'idle' && (
            <div className="flex flex-col items-center gap-3 rounded-3xl bg-white/55 px-10 py-10 text-ink-faint shadow-sm backdrop-blur-sm">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/80 shadow-sm">
                <MapPinned size={30} strokeWidth={1.5} className="text-accent" />
              </div>

              <p className="max-w-[220px] text-sm">
                Select a country and generate a 2025 forecast.
              </p>
            </div>
          )}

          {/* LOADING */}
          {status === 'loading' && (
            <div className="flex w-full max-w-sm flex-col items-center rounded-3xl bg-white/55 px-6 py-7 shadow-sm backdrop-blur-sm">

              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10">
                <Loader2
                  size={30}
                  className="animate-spin text-accent"
                />
              </div>

              <p className="mt-4 text-base font-semibold text-ink">
                Analyzing historical tourism data...
              </p>

              <div className="mt-5 w-full space-y-2 text-left">

                <div className="flex items-center gap-3 rounded-xl bg-white/75 px-4 py-3 shadow-sm">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/10 text-xs font-bold text-accent">
                    ✓
                  </span>

                  <span className="text-sm text-ink-soft">
                    2022 — Historical arrivals analyzed
                  </span>
                </div>

                <div className="flex items-center gap-3 rounded-xl bg-white/75 px-4 py-3 shadow-sm">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/10 text-xs font-bold text-accent">
                    ✓
                  </span>

                  <span className="text-sm text-ink-soft">
                    2023 — Historical arrivals analyzed
                  </span>
                </div>

                <div className="flex items-center gap-3 rounded-xl bg-white/75 px-4 py-3 shadow-sm">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/10 text-xs font-bold text-accent">
                    ✓
                  </span>

                  <span className="text-sm text-ink-soft">
                    2024 — Latest actual arrivals analyzed
                  </span>
                </div>

              </div>

              <div className="mt-5 w-full border-t border-black/5 pt-5 text-center">

                <p className="text-sm font-semibold text-ink">
                  Generating 2025 forecast...
                </p>

                <p className="mt-1 text-xs text-accent">
                  Random Forest model running...
                </p>

              </div>

            </div>
          )}

          {/* ERROR */}
          {status === 'error' && (
            <div className="flex flex-col items-center gap-3 rounded-3xl bg-red-50/70 px-10 py-10 text-signal-high shadow-sm">

              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-100/70">
                <AlertTriangle size={28} strokeWidth={1.75} />
              </div>

              <p className="max-w-[240px] text-sm font-medium">
                {error || 'Something went wrong while generating the forecast.'}
              </p>

              <p className="text-xs text-ink-faint">
                Please try again.
              </p>

            </div>
          )}

          {/* SUCCESS */}
          {status === 'success' && result && (
            <div className="flex w-full flex-col items-center gap-4 rounded-3xl bg-white/45 px-5 py-5 backdrop-blur-sm">

              {/* Country */}
              <span className="text-sm font-semibold text-ink-soft">
                {result.country}
              </span>

              {/* Forecast */}
              <span className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-ink-faint">
                <BarChart3 size={13} />
                2025 Tourist Arrivals
              </span>

              <span className="num-display text-5xl font-semibold text-ink sm:text-6xl">
                {formatMillions(result.predicted_arrivals)}
              </span>

              <span className="-mt-2 text-xs text-ink-faint">
                predicted tourist arrivals
              </span>

              {/* Change */}
              {result.change_percent !== null && (
                <div className="mt-2 flex items-center gap-2 rounded-full bg-accent/10 px-4 py-2 shadow-sm">

                  {result.change_percent >= 0 ? (
                    <TrendingUp size={16} className="text-accent" />
                  ) : (
                    <TrendingDown size={16} className="text-signal-high" />
                  )}

                  <span className="text-sm font-semibold text-ink">
                    {result.change_percent >= 0 ? '+' : ''}
                    {result.change_percent}%
                  </span>

                  <span className="text-xs text-ink-soft">
                    vs 2024
                  </span>

                </div>
              )}

              {/* 2024 vs 2025 */}
              <div className="mt-4 grid w-full grid-cols-2 gap-3">

                <div className="rounded-xl bg-[#eaf2f7]/80 p-3 text-left shadow-sm">
                  <p className="text-xs text-ink-faint">
                    2024 Actual
                  </p>

                  <p className="mt-1 text-lg font-semibold text-ink">
                    {result.actual_2024 !== null
                      ? formatMillions(result.actual_2024)
                      : 'N/A'}
                  </p>
                </div>

                <div className="rounded-xl bg-[#e6f4f2]/80 p-3 text-left shadow-sm">
                  <p className="text-xs text-ink-faint">
                    2025 Forecast
                  </p>

                  <p className="mt-1 text-lg font-semibold text-ink">
                    {formatMillions(result.predicted_arrivals)}
                  </p>
                </div>

              </div>

              <p className="mt-4 text-sm font-medium text-ink-soft">
                {result.change_percent >= 0
                  ? 'Tourist arrivals are expected to increase compared with 2024.'
                  : 'Tourist arrivals are expected to decrease compared with 2024.'}
              </p>

              <div className="mt-5 w-full rounded-2xl bg-white/70 p-4 text-left shadow-sm">
                <p className="text-[10px] font-bold uppercase tracking-[.14em] text-accent">
                  Forecast basis
                </p>

                <p className="mt-2 text-sm font-semibold text-ink">
                  Historical tourism patterns
                </p>

                <p className="mt-1 text-xs leading-5 text-ink-soft">
                  The 2025 estimate is generated from historical tourism data using the trained Random Forest model.
                </p>
              </div>

              {/* Model */}
              <span className="mt-2 rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
                Model: Random Forest
              </span>

            </div>
          )}

        </div>
      </div>
    </div>
  )
}