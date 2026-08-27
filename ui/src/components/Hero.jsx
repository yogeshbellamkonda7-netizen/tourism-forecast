import { ArrowRight, BarChart3, Globe2, MapPinned, Sparkles, TrendingUp } from 'lucide-react'

export default function Hero({ onStart }) {
  return (
    <section className="relative overflow-hidden rounded-[30px] border border-border bg-white shadow-soft">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_82%_18%,rgba(12,110,107,.13),transparent_22rem),radial-gradient(circle_at_15%_100%,rgba(245,158,11,.08),transparent_20rem)]" />
      <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full border-[36px] border-accent/5" />
      <div className="absolute -bottom-36 right-20 h-80 w-80 rounded-full border-[50px] border-amber-400/5" />

      <div className="relative grid gap-8 p-7 sm:p-10 lg:grid-cols-[1.15fr_.85fr] lg:p-12">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/15 bg-accent-soft px-3 py-1.5 text-[11px] font-bold uppercase tracking-[.13em] text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            Tourism intelligence · ML project
          </span>

          <h1 className="mt-6 max-w-2xl font-display text-4xl font-bold leading-[1.04] tracking-tight text-ink sm:text-5xl xl:text-6xl">
            <span className="block">Predict Tourism</span>
            <span className="block text-accent">Receipts with AI</span>
          </h1>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-ink-soft sm:text-base">
            Predict future tourism revenue using historical tourism counts, tourism expenditure, GDP, inflation and other destination-related factors — then explore the story behind the forecast.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onStart}
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-accent-dark"
            >
              Start Prediction <ArrowRight size={16} />
            </button>
            <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-canvas px-4 py-3 text-sm font-semibold text-ink-soft">
              <Globe2 size={16} className="text-accent" />
              Country-level forecasting
            </div>
          </div>
        </div>

        <div className="relative flex items-center">
          <div className="w-full rounded-3xl border border-accent/10 bg-[#F6FBFA] p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[.15em] text-ink-faint">Tourism outlook</p>
                <p className="mt-1 font-display text-xl font-bold text-ink">From data to insight</p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-accent shadow-sm"><MapPinned size={19} /></span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              {[
                [Sparkles, 'Predict', 'Future receipts'],
                [TrendingUp, 'Track', 'Historical trends'],
                [BarChart3, 'Compare', 'Country outlooks'],
                [Globe2, 'Understand', 'Tourism drivers'],
              ].map(([Icon, title, text]) => (
                <div key={title} className="rounded-2xl border border-white bg-white p-4 shadow-sm">
                  <Icon size={18} className="text-accent" />
                  <p className="mt-3 text-xs font-bold text-ink">{title}</p>
                  <p className="mt-1 text-[10px] leading-4 text-ink-soft">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
