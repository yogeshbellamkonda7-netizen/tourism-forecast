import { useState } from 'react'
import {
  BarChart3,
  BrainCircuit,
  ChevronRight,
  Compass,
  History,
  Home,
  Menu,
  Sparkles,
  X,
} from 'lucide-react'

const NAV_ITEMS = [
  {
    id: 'home',
    label: 'Home',
    icon: Home,
    description: 'Project overview',
  },
  {
    id: 'prediction',
    label: 'Forecast',
    icon: Sparkles,
    description: '2025 tourist arrivals',
  },
  {
    id: 'analytics',
    label: 'Analytics',
    icon: BarChart3,
    description: 'Trends & comparisons',
  },
  {
    id: 'models',
    label: 'Models & History',
    icon: BrainCircuit,
    description: 'Models and past forecasts',
  },
]

export default function Navbar({
  activePage,
  onNavigate,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false)

  const go = (page) => {
    onNavigate(page)
    setDrawerOpen(false)
  }

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[272px] border-r border-[#8fc5c1] bg-gradient-to-b from-[#a9d8d4] via-[#b9dfdc] to-[#b1d4dc] lg:flex lg:flex-col">
        <SidebarContent
          activePage={activePage}
          onNavigate={onNavigate}
        />
      </aside>

      {/* MOBILE HEADER */}
      <header className="sticky top-0 z-30 flex h-[70px] items-center border-b border-[#cfe4e3] bg-[#e8f5f4]/95 px-4 shadow-sm backdrop-blur-xl lg:hidden">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open navigation"
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#cfe4e3] bg-white/80 text-ink shadow-sm transition hover:border-accent hover:text-accent"
        >
          <Menu size={21} />
        </button>

        <button
          type="button"
          onClick={() => go('home')}
          className="ml-3 flex items-center gap-2.5 text-left"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-white shadow-soft">
            <Compass size={20} />
          </span>

          <span>
            <span className="block font-display text-base font-bold text-ink">
              TourSight AI
            </span>

            <span className="block text-[10px] font-medium uppercase tracking-[.14em] text-ink-faint">
              Tourism Intelligence
            </span>
          </span>
        </button>
      </header>

      {/* MOBILE DRAWER */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-ink/30 backdrop-blur-sm"
          />

          <aside className="relative flex h-full w-[290px] flex-col border-r border-[#8fc5c1] bg-gradient-to-b from-[#a9d8d4] via-[#b9dfdc] to-[#b1d4dc] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#cfe4e3] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-white shadow-soft">
                  <Compass size={20} />
                </span>

                <div>
                  <p className="font-display text-base font-bold text-ink">
                    TourSight AI
                  </p>

                  <p className="text-[10px] font-semibold uppercase tracking-[.13em] text-ink-faint">
                    Tourism Intelligence
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-ink-soft transition hover:bg-white/70 hover:text-ink"
              >
                <X size={19} />
              </button>
            </div>

            <SidebarNav
              activePage={activePage}
              onNavigate={go}
            />
          </aside>
        </div>
      )}
    </>
  )
}

function SidebarContent({
  activePage,
  onNavigate,
}) {
  return (
    <>
      {/* LOGO */}
      <div className="px-6 pb-5 pt-7">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-3 text-left"
        >
          <span className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-white shadow-soft">
            <Compass
              size={22}
              strokeWidth={2.2}
            />

            <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-[#e5f5f3] bg-amber-300" />
          </span>

          <span>
            <span className="block font-display text-xl font-bold tracking-tight text-ink">
              TourSight AI
            </span>

            <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[.14em] text-ink-faint">
              Tourism Intelligence
            </span>
          </span>
        </button>
      </div>

      {/* SYSTEM INFO */}
      <div className="mx-5 mb-4 rounded-2xl border border-[#c9e2e0] bg-white/65 px-4 py-3 shadow-sm backdrop-blur-sm">
        <div className="flex items-center gap-2 text-xs font-bold text-accent">
          <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
          ML forecasting system
        </div>

        <p className="mt-1 text-[11px] leading-5 text-ink-soft">
          Explore tourist-arrival forecasts, trends and insights in one place.
        </p>
      </div>

      {/* NAVIGATION */}
      <SidebarNav
        activePage={activePage}
        onNavigate={onNavigate}
      />

      {/* PROJECT FOCUS */}
      <div className="mt-auto border-t border-[#cfe4e3] p-5">
        <div className="rounded-2xl border border-[#d2e6e5] bg-white/65 p-3.5 shadow-sm backdrop-blur-sm">
          <p className="text-[10px] font-bold uppercase tracking-[.14em] text-ink-faint">
            Project focus
          </p>

          <p className="mt-1.5 text-xs font-semibold text-ink">
            Tourist arrival forecasting
          </p>

          <p className="mt-1 text-[11px] leading-4 text-ink-soft">
            Historical patterns + machine learning
          </p>
        </div>
      </div>
    </>
  )
}

function SidebarNav({
  activePage,
  onNavigate,
}) {
  return (
    <nav className="flex-1 space-y-1 px-4 py-2">
      <p className="px-3 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[.16em] text-ink-faint">
        Workspace
      </p>

      {NAV_ITEMS.map(
        ({
          id,
          label,
          icon: Icon,
          description,
        }) => {
          const active = activePage === id

          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className={[
                'group flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left transition-all duration-200',
                active
                  ? 'bg-accent text-white shadow-[0_10px_25px_rgba(12,110,107,0.22)]'
                  : 'text-ink-soft hover:bg-white/70 hover:text-ink hover:shadow-sm',
              ].join(' ')}
            >
              <span
                className={[
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition',
                  active
                    ? 'bg-white/20 text-white shadow-sm'
                    : 'bg-white/75 text-accent shadow-sm group-hover:bg-accent-soft',
                ].join(' ')}
              >
                <Icon
                  size={18}
                  strokeWidth={2}
                />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">
                  {label}
                </span>

                <span
                  className={
                    active
                      ? 'block text-[10px] text-white/75'
                      : 'block text-[10px] text-ink-faint'
                  }
                >
                  {description}
                </span>
              </span>

              <ChevronRight
                size={15}
                className={
                  active
                    ? 'opacity-100'
                    : 'opacity-0 group-hover:opacity-50'
                }
              />
            </button>
          )
        }
      )}

      {/* REVIEW TEXT */}
      <div className="mt-4 px-3 pt-3">
        <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-ink-faint">
          <History size={13} />
          Review forecasts and model results in Models & History.
        </div>
      </div>
    </nav>
  )
}