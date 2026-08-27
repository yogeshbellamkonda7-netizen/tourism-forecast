import { Compass, Github } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="lg:ml-[272px] bg-white">

      {/* Top separator */}
      <div className="h-[1px] bg-accent" />

      <div className="mx-auto max-w-[1500px] px-5 py-4 sm:px-6 lg:px-8">

        {/* Main footer information */}
        <div className="grid gap-5 md:grid-cols-[1.2fr_1fr]">

          {/* TourSight AI */}
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-white">
                <Compass size={18} />
              </span>

              <div>
                <h3 className="font-display text-base font-bold text-ink">
                  TourSight AI
                </h3>

                <p className="text-[9px] font-semibold uppercase tracking-[.14em] text-ink-faint">
                  Tourism Intelligence
                </p>
              </div>
            </div>

            <p className="mt-2 max-w-md text-xs leading-5 text-ink-soft">
              ML-powered tourism receipts forecasting for data-driven tourism insights.
            </p>
          </div>

          {/* Project Team */}
          <div>
            <h3 className="font-display text-sm font-bold text-ink">
              Project Team
            </h3>

            <div className="mt-2 grid grid-cols-2 gap-x-5 gap-y-1.5 text-xs">
              <p>
                <span className="font-semibold text-ink">Yogesh</span>
                <span className="text-ink-soft"> · Data & Deployment</span>
              </p>

              <p>
                <span className="font-semibold text-ink">Navya Sri</span>
                <span className="text-ink-soft"> · Data Preprocessing</span>
              </p>

              <p>
                <span className="font-semibold text-ink">Bhargavi</span>
                <span className="text-ink-soft"> · ML Models</span>
              </p>

              <p>
                <span className="font-semibold text-ink">Sarayu</span>
                <span className="text-ink-soft"> · UI / Frontend</span>
              </p>
            </div>
          </div>

        </div>

        {/* Second separator */}
        <div className="mt-4 h-[2px] bg-border" />

        {/* 2026 / footer metadata */}
        <div className="flex flex-col gap-1.5 pt-2.5 text-[11px] text-ink-faint sm:flex-row sm:items-center sm:justify-between">
          <span>
            © 2026 TourSight AI · Tourism Demand Prediction System
          </span>

          <span className="inline-flex items-center gap-1.5">
            <Github size={12} />
            University Project Expo
          </span>
        </div>

      </div>
    </footer>
  )
}