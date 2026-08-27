import {
  ArrowRight,
  BarChart3,
  Globe2,
  MapPinned,
  Sparkles,
  TrendingUp,
} from 'lucide-react'

// ============================================================
// TOURISM IMAGES
// External images — no local image files required
// ============================================================

const heroImage =
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1600&q=90'

const miniImages = [
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=85',

  'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=600&q=85',

  'https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=600&q=85',
]


export default function Hero({ onStart }) {
  return (

    <section className="relative overflow-hidden rounded-[30px] border border-border bg-white shadow-soft">

      {/* ======================================================
          BACKGROUND TOURISM IMAGE
          ====================================================== */}

      <div className="absolute inset-0 overflow-hidden rounded-[30px]">

        <img
          src={heroImage}
          alt="Tourism landscape"
          className="h-full w-full object-cover"
        />

        {/* Soft white overlay so the original content remains readable */}
        <div className="absolute inset-0 " />

        {/* Accent gradients */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_82%_18%,rgba(12,110,107,.13),transparent_22rem),radial-gradient(circle_at_15%_100%,rgba(245,158,11,.08),transparent_20rem)]" />

      </div>


      {/* ======================================================
          DECORATIVE CIRCLES
          ====================================================== */}

      <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full border-[36px] border-accent/5" />

      <div className="absolute -bottom-36 right-20 h-80 w-80 rounded-full border-[50px] border-amber-400/5" />


      {/* ======================================================
          MAIN HERO CONTENT
          ====================================================== */}

      <div className="relative grid gap-8 p-7 sm:p-10 lg:grid-cols-[1.15fr_.85fr] lg:p-12">


        {/* ====================================================
            LEFT SIDE
            EXISTING CONTENT PRESERVED
            ==================================================== */}

        <div className="max-w-3xl">

          <span className="inline-flex items-center gap-2 rounded-full border border-accent/15 bg-white/90 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[.13em] text-accent shadow-sm">

            <span className="h-1.5 w-1.5 rounded-full bg-accent" />

            Tourism intelligence · ML project

          </span>


          <h1 className="mt-6 max-w-2xl font-display text-4xl font-bold leading-[1.04] tracking-tight text-ink sm:text-5xl xl:text-6xl">

            <span className="block">
              Predict Tourism
            </span>

            <span className="block text-accent">
              Receipts with AI
            </span>

          </h1>


          <p className="mt-5 max-w-2xl text-sm leading-7 text-ink-soft sm:text-base">

            Predict future tourism revenue using historical tourism counts,
            tourism expenditure, GDP, inflation and other destination-related
            factors — then explore the story behind the forecast.

          </p>


          {/* ==================================================
              BUTTONS
              ================================================== */}

          <div className="mt-7 flex flex-wrap gap-3">

            <button
              type="button"
              onClick={onStart}
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-accent-dark"
            >

              Start Prediction

              <ArrowRight size={16} />

            </button>


            <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-white/90 px-4 py-3 text-sm font-semibold text-ink-soft shadow-sm">

              <Globe2
                size={16}
                className="text-accent"
              />

              Country-level forecasting

            </div>

          </div>


          {/* ==================================================
              EXTRA HERO STATS
              ADDED FROM UPDATED UI
              ================================================== */}

          

        </div>


        {/* ====================================================
            RIGHT SIDE
            ORIGINAL DATA CARDS + NEW IMAGES
            ==================================================== */}

        <div className="relative min-h-[390px]">


          {/* ==================================================
              MAIN TOURISM IMAGE CARD
              ================================================== */}

          <div className="absolute right-0 top-0 w-[78%] overflow-hidden rounded-[28px] border border-white/70 bg-white/80 p-2 shadow-xl backdrop-blur-sm">

            <img
              src={miniImages[0]}
              alt="Tropical tourism destination"
              className="h-48 w-full rounded-[21px] object-cover"
            />

            <div className="flex items-center justify-between px-3 py-3">

              <div>

                <p className="text-[10px] font-bold uppercase tracking-widest text-ink-faint">
                  Explore
                </p>

                <p className="font-display text-sm font-black text-ink">
                  Destination signals
                </p>

              </div>

              <TrendingUp
                className="text-accent"
                size={18}
              />

            </div>

          </div>


          {/* ==================================================
              ORIGINAL "TOURISM OUTLOOK" INFORMATION
              PRESERVED
              ================================================== */}

          <div className="absolute bottom-0 left-0 w-[82%] rounded-3xl border border-accent/10 bg-[#F6FBFA]/95 p-4 shadow-lg backdrop-blur-sm">

            <div className="flex items-center justify-between">

              <div>

                <p className="text-[10px] font-bold uppercase tracking-[.15em] text-ink-faint">
                  Tourism outlook
                </p>

                <p className="mt-1 font-display text-xl font-bold text-ink">
                  From data to insight
                </p>

              </div>

              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-accent shadow-sm">

                <MapPinned size={19} />

              </span>

            </div>


            {/* ==================================================
                ORIGINAL FOUR INFORMATION CARDS
                ================================================== */}

            <div className="mt-4 grid grid-cols-2 gap-2.5">

              {[
                [Sparkles, 'Predict', 'Future receipts'],
                [TrendingUp, 'Track', 'Historical trends'],
                [BarChart3, 'Compare', 'Country outlooks'],
                [Globe2, 'Understand', 'Tourism drivers'],
              ].map(([Icon, title, text]) => (

                <div
                  key={title}
                  className="rounded-2xl border border-white bg-white p-3 shadow-sm"
                >

                  <Icon
                    size={18}
                    className="text-accent"
                  />

                  <p className="mt-2 text-xs font-bold text-ink">
                    {title}
                  </p>

                  <p className="mt-1 text-[10px] leading-4 text-ink-soft">
                    {text}
                  </p>

                </div>

              ))}

            </div>

          </div>


          {/* ==================================================
              MOUNTAIN IMAGE CARD
              ================================================== */}

          <div className="absolute bottom-5 right-[-8px] w-48 overflow-hidden rounded-[25px] border border-white/70 bg-white/80 p-2 shadow-xl backdrop-blur-sm">

            <img
              src={miniImages[1]}
              alt="Mountain tourism destination"
              className="h-28 w-full rounded-[19px] object-cover"
            />

            <div className="px-3 py-2">

              <p className="text-xs font-black text-ink">
                Tourism pulse
              </p>

              <p className="text-[10px] text-ink-soft">
                Patterns across time
              </p>

            </div>

          </div>


          {/* ==================================================
              CIRCULAR IMAGE
              ================================================== */}

          <div className="absolute bottom-20 right-[8%] h-20 w-20 overflow-hidden rounded-full border-4 border-white/80 shadow-xl">

            <img
              src={miniImages[2]}
              alt="Travel destination"
              className="h-full w-full object-cover"
            />

          </div>


        </div>

      </div>

    </section>
  )
}