import { useEffect, useState } from 'react'

import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BrainCircuit,
  CheckCircle2,
  Clock3,
  Globe2,
  History,
  LineChart as LineChartIcon,
  Loader2,
  MapPin,
  Medal,
  Sparkles,
  Trash2,
  TrendingDown,
  TrendingUp,
  Users,
} from 'lucide-react'

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import Hero from '../components/Hero'
import PredictionForm from '../components/PredictionForm'
import PredictionResult from '../components/PredictionResult'

import {
  getForecast,
  getCountryHistory,
  getTopCountries,
  compareCountries,
  getModelPerformance,
} from '../services/api'

import { COUNTRIES } from '../services/countries'


const HISTORY_KEY = 'tourist_arrival_forecast_history'


// ============================================================
// FORMATTING
// ============================================================

const formatMillions = (value) =>
  `${(Number(value || 0) / 1_000_000).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} M`

const formatNumber = (value) =>
  Number(value || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 0,
  })


// ============================================================
// SECTION TITLE
// ============================================================

function SectionTitle({
  eyebrow,
  title,
  text,
  icon: Icon = BarChart3,
}) {
  return (
    <div className="mb-6">
      <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.16em] text-accent">
        <Icon size={14} />
        {eyebrow}
      </div>

      <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        {title}
      </h2>

      {text && (
        <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-soft">
          {text}
        </p>
      )}
    </div>
  )
}


// ============================================================
// STAT CARD
// ============================================================

function StatCard({
  icon: Icon,
  label,
  value,
  note,
}) {
  return (
    <div className="soft-card p-5">
      <div className="flex items-start justify-between gap-3">

        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
          <Icon size={19} />
        </span>

        <ArrowUpRight
          size={15}
          className="text-ink-faint"
        />

      </div>

      <p className="mt-5 text-[11px] font-semibold uppercase tracking-[.12em] text-ink-faint">
        {label}
      </p>

      <p className="mt-1 font-display text-xl font-bold text-ink">
        {value}
      </p>

      {note && (
        <p className="mt-1 text-xs text-ink-soft">
          {note}
        </p>
      )}
    </div>
  )
}


// ============================================================
// DASHBOARD
// ============================================================

export default function Dashboard({
  activePage,
  onNavigate,
}) {
  const [status, setStatus] = useState('idle')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const [countryHistory, setCountryHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [historyError, setHistoryError] = useState('')

  const [topCountries, setTopCountries] = useState([])
  const [topCountriesLoading, setTopCountriesLoading] = useState(false)
  const [topCountriesError, setTopCountriesError] = useState('')

  const [countryA, setCountryA] = useState('')
  const [countryB, setCountryB] = useState('')
  const [compareLoading, setCompareLoading] = useState(false)
  const [compareError, setCompareError] = useState('')
  const [comparison, setComparison] = useState(null)

  const [modelPerformance, setModelPerformance] = useState([])
  const [modelLoading, setModelLoading] = useState(false)
  const [modelError, setModelError] = useState('')

  const [history, setHistory] = useState(() => {
    try {
      return (
        JSON.parse(
          localStorage.getItem(HISTORY_KEY)
        ) || []
      )
    } catch {
      return []
    }
  })


  // ==========================================================
  // LOCAL HISTORY
  // ==========================================================

  useEffect(() => {
    localStorage.setItem(
      HISTORY_KEY,
      JSON.stringify(history)
    )
  }, [history])


  // ==========================================================
  // INITIAL DATA
  // ==========================================================

  useEffect(() => {
    loadTopCountries()
    loadModelPerformance()
  }, [])


  // ==========================================================
  // TOP COUNTRIES
  // ==========================================================

  async function loadTopCountries() {
    setTopCountriesLoading(true)
    setTopCountriesError('')

    try {
      const data = await getTopCountries()

      const rankings = Array.isArray(data)
        ? data
        : data?.rankings ||
          data?.countries ||
          []

      setTopCountries(rankings)
    } catch (err) {
      setTopCountriesError(
        err.message || 'Unable to load rankings.'
      )

      setTopCountries([])
    } finally {
      setTopCountriesLoading(false)
    }
  }


  // ==========================================================
  // MODEL PERFORMANCE
  // ==========================================================

  async function loadModelPerformance() {
    setModelLoading(true)
    setModelError('')

    try {
      const data = await getModelPerformance()

      setModelPerformance(
        Array.isArray(data)
          ? data
          : data?.models ||
            data?.performance ||
            []
      )
    } catch (err) {
      setModelError(
        err.message ||
        'Unable to load model performance.'
      )

      setModelPerformance([])
    } finally {
      setModelLoading(false)
    }
  }


  // ==========================================================
  // PREDICTION
  // ==========================================================

  async function handlePredict(payload) {
    const country =
      payload?.country || payload

    if (!country) {
      setError('Please select a country.')
      setStatus('error')
      return
    }

    setStatus('loading')
    setError('')
    setResult(null)

    try {
      /*
       * The API request and delay run together.
       * This makes the forecasting process visible
       * instead of showing the result instantly.
       */
      const [response] = await Promise.all([
        getForecast(country),

        new Promise((resolve) =>
          setTimeout(resolve, 3000)
        ),
      ])

      let finalResult = {
        ...response,
      }


      // --------------------------------------------------------
      // LOAD COUNTRY HISTORY
      // --------------------------------------------------------

      setHistoryLoading(true)
      setHistoryError('')

      try {
        const data =
          await getCountryHistory(country)

        const records =
          Array.isArray(data)
            ? data
            : data?.history || []

        setCountryHistory(records)


        // ------------------------------------------------------
        // FIND 2024 ACTUAL
        // ------------------------------------------------------

        if (finalResult.actual_2024 == null) {
          const actual2024 =
            records.find(
              (item) =>
                Number(item.year) === 2024
            )

          if (actual2024) {
            finalResult.actual_2024 =
              Number(
                actual2024.tourist_arrivals ??
                actual2024.arrivals ??
                actual2024.predicted_arrivals ??
                0
              )
          }
        }


        // ------------------------------------------------------
        // CALCULATE CHANGE
        // ------------------------------------------------------

        if (
          finalResult.change_percent == null &&
          finalResult.actual_2024 != null
        ) {
          const actual =
            Number(
              finalResult.actual_2024
            )

          const forecast =
            Number(
              finalResult.predicted_arrivals
            )

          if (actual !== 0) {
            finalResult.change_percent =
              Number(
                (
                  (
                    (forecast - actual) /
                    actual
                  ) * 100
                ).toFixed(2)
              )
          }
        }

      } catch (err) {
        setHistoryError(
          err.message ||
          'Unable to load country history.'
        )

        setCountryHistory([])

      } finally {
        setHistoryLoading(false)
      }


      // --------------------------------------------------------
      // SHOW RESULT
      // --------------------------------------------------------

      setResult(finalResult)
      setStatus('success')


      // --------------------------------------------------------
      // SAVE FORECAST HISTORY
      // --------------------------------------------------------

      setHistory((previous) => [
        {
          id: Date.now(),

          country:
            finalResult.country,

          prediction:
            finalResult.predicted_arrivals,

          year:
            finalResult.year,

          date:
            new Date().toLocaleString(),
        },

        ...previous,

      ].slice(0, 10))


      loadTopCountries()

    } catch (err) {
      setError(
        err.message ||
        'Unable to generate forecast.'
      )

      setStatus('error')
    }
  }


  // ==========================================================
  // COUNTRY COMPARISON
  // ==========================================================

  async function handleCompare() {
    if (!countryA || !countryB) {
      setCompareError(
        'Please select both countries.'
      )
      return
    }

    if (countryA === countryB) {
      setCompareError(
        'Please select two different countries.'
      )
      return
    }

    setCompareLoading(true)
    setCompareError('')
    setComparison(null)

    try {
      const data =
        await compareCountries(
          countryA,
          countryB
        )

      setComparison(data)

    } catch (err) {
      setCompareError(
        err.message ||
        'Unable to compare countries.'
      )

    } finally {
      setCompareLoading(false)
    }
  }


  // ==========================================================
  // CLEAR HISTORY
  // ==========================================================

  function clearHistory() {
    setHistory([])
    localStorage.removeItem(HISTORY_KEY)
  }


  // ==========================================================
  // HOME
  // ==========================================================

  if (activePage === 'home') {
    return (
      <main className="lg:ml-[272px]">

        <div className="mx-auto max-w-[1500px] px-5 py-7 sm:px-8 lg:px-10 lg:py-9">

          <Hero
            onStart={() =>
              onNavigate('prediction')
            }
          />


          <section className="mt-12">

            <SectionTitle
              eyebrow="How it works"
              title="From historical tourism data to a 2025 forecast"
              text="TourSight AI uses historical tourist-arrival patterns and machine learning to estimate future tourism activity."
              icon={Sparkles}
            />


            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">

              {[
                [
                  '01',
                  'Choose a country',
                  'Select a country from the available tourism dataset.',
                  MapPin,
                ],

                [
                  '02',
                  'Use historical patterns',
                  'Previous tourist-arrival values provide the forecasting history.',
                  History,
                ],

                [
                  '03',
                  'Generate forecast',
                  'The trained Random Forest model generates the 2025 arrival forecast.',
                  BrainCircuit,
                ],

                [
                  '04',
                  'Explore insights',
                  'Study historical trends, rankings and country comparisons.',
                  BarChart3,
                ],

              ].map(
                ([num, title, text, Icon]) => (

                  <div
                    key={num}
                    className="soft-card relative overflow-hidden p-5"
                  >

                    <span className="absolute right-4 top-3 font-display text-5xl font-bold text-accent/5">
                      {num}
                    </span>

                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                      <Icon size={19} />
                    </span>

                    <h3 className="mt-5 font-display text-base font-bold text-ink">
                      {title}
                    </h3>

                    <p className="mt-2 text-xs leading-5 text-ink-soft">
                      {text}
                    </p>

                  </div>

                )
              )}

            </div>

          </section>


          <section className="mt-8">

            <SectionTitle
              eyebrow="Project highlights"
              title="Tourism forecasting at a glance"
              text="Key information about the forecasting system."
              icon={Globe2}
            />


            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">

              <StatCard
                icon={Globe2}
                label="Countries"
                value="59"
                note="Countries included in the 2025 forecasting dataset."
              />

              <StatCard
                icon={History}
                label="Training period"
                value="2017–2024"
                note="Historical data used to train the final model."
              />

              <StatCard
                icon={TrendingUp}
                label="Forecast"
                value="2025"
                note="Future tourist-arrival forecast."
              />

              <StatCard
                icon={BrainCircuit}
                label="Selected model"
                value="Random Forest"
                note="Final model used for forecasting."
              />

            </div>

          </section>

        </div>

      </main>
    )
  }


  // ==========================================================
  // PREDICTION
  // ==========================================================

  if (activePage === 'prediction') {
    return (
      <main className="lg:ml-[272px]">

        <div className="mx-auto max-w-[1500px] px-5 py-7 sm:px-8 lg:px-10 lg:py-9">

          <SectionTitle
            eyebrow="Forecast studio"
            title="Forecast 2025 tourist arrivals"
            text="Select a country to generate its expected tourist arrivals for 2025."
            icon={Sparkles}
          />


          {/* ==================================================
              MAIN FORECAST AREA
              LEFT = FORM + INFORMATION
              RIGHT = RESULT
              ================================================== */}

          <div className="grid items-start gap-6 xl:grid-cols-[.95fr_1.05fr]">


            {/* =================================================
                LEFT COLUMN
                ================================================= */}

            <div className="flex flex-col gap-4">

              <PredictionForm
                onSubmit={handlePredict}
                isLoading={
                  status === 'loading'
                }
              />


              {/* =================================================
                  FORECASTING INFORMATION
                  NO IMAGE FILE REQUIRED
                  ================================================= */}

              <div className="relative min-h-[300px] overflow-hidden rounded-2xl border border-border bg-accent-soft/30 p-6 sm:p-7">

                {/* Decorative background */}
                <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/50" />

                <div className="pointer-events-none absolute -bottom-20 -left-20 h-48 w-48 rounded-full bg-white/40" />


                <div className="relative z-10">

                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-accent shadow-sm">
                    <TrendingUp size={20} />
                  </div>


                  <p className="mt-5 text-[10px] font-bold uppercase tracking-[.16em] text-accent">
                    Tourism Demand Forecasting
                  </p>


                  <h3 className="mt-2 font-display text-xl font-bold text-ink">
                    Turning historical patterns into future insights.
                  </h3>


                  <p className="mt-2 max-w-lg text-sm leading-6 text-ink-soft">
                    The trained Random Forest model analyzes historical tourist-arrival
                    patterns to estimate expected arrivals for 2025.
                  </p>


                  {/* Forecast process */}
                  <div className="mt-5 grid gap-2 sm:grid-cols-3">

                    <div className="rounded-xl bg-white/80 p-3">

                      <p className="text-[10px] font-bold uppercase tracking-wider text-accent">
                        01
                      </p>

                      <p className="mt-1 text-xs font-bold text-ink">
                        Historical data
                      </p>

                      <p className="mt-1 text-[10px] leading-4 text-ink-soft">
                        Previous arrival patterns
                      </p>

                    </div>


                    <div className="rounded-xl bg-white/80 p-3">

                      <p className="text-[10px] font-bold uppercase tracking-wider text-accent">
                        02
                      </p>

                      <p className="mt-1 text-xs font-bold text-ink">
                        Machine learning
                      </p>

                      <p className="mt-1 text-[10px] leading-4 text-ink-soft">
                        Random Forest analysis
                      </p>

                    </div>


                    <div className="rounded-xl bg-white/80 p-3">

                      <p className="text-[10px] font-bold uppercase tracking-wider text-accent">
                        03
                      </p>

                      <p className="mt-1 text-xs font-bold text-ink">
                        2025 forecast
                      </p>

                      <p className="mt-1 text-[10px] leading-4 text-ink-soft">
                        Expected tourist arrivals
                      </p>

                    </div>

                  </div>

                </div>

              </div>

            </div>


            {/* =================================================
                RIGHT COLUMN
                ================================================= */}

            <PredictionResult
              status={status}
              result={result}
              error={error}
            />

          </div>


          {/* ==================================================
              BEST PLACES TO VISIT
              BELOW BOTH MAIN CARDS
              ================================================== */}

          {status === 'success' &&
            result?.destinations?.length > 0 && (

              <section className="mt-6 soft-card p-6 sm:p-7">

                <div className="mb-4">

                  <h3 className="flex items-center gap-2 font-display text-lg font-bold text-ink">

                    <MapPin
                      size={18}
                      className="text-accent"
                    />

                    Best Places to Visit

                  </h3>


                  <p className="mt-1 text-xs text-ink-soft">
                    Popular destinations to explore in {result.country}
                  </p>

                </div>


                <div className="grid gap-3 sm:grid-cols-3">

                  {result.destinations.map(
                    (destination, index) => (

                      <div
                        key={destination}
                        className="group rounded-xl bg-canvas p-4 transition-all hover:-translate-y-0.5 hover:bg-accent-soft"
                      >

                        <div className="flex items-center gap-3">

                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-xs font-bold text-accent">
                            {index + 1}
                          </span>

                          <p className="text-sm font-semibold text-ink">
                            {destination}
                          </p>

                        </div>


                        <p className="mt-2 pl-11 text-[10px] text-ink-faint">
                          Recommended destination
                        </p>

                      </div>

                    )
                  )}

                </div>

              </section>

            )}


          {/* ==================================================
              FORECAST EXPLANATION
              ================================================== */}

          <div className="mt-6 grid gap-4 md:grid-cols-3">

            {[
              [
                Users,
                'Historical arrivals',
                'Previous tourist-arrival patterns provide the main forecasting information.',
              ],

              [
                BrainCircuit,
                'Random Forest',
                'The selected machine learning model generates the 2025 forecast.',
              ],

              [
                TrendingUp,
                'Forecast change',
                'The result compares the 2025 forecast with 2024 actual arrivals.',
              ],

            ].map(
              ([Icon, title, text]) => (

                <div
                  key={title}
                  className="soft-card p-5"
                >

                  <Icon
                    size={19}
                    className="text-accent"
                  />

                  <h3 className="mt-4 font-display text-sm font-bold text-ink">
                    {title}
                  </h3>

                  <p className="mt-1.5 text-xs leading-5 text-ink-soft">
                    {text}
                  </p>

                </div>

              )
            )}

          </div>

        </div>

      </main>
    )
  }


  // ==========================================================
  // ANALYTICS
  // ==========================================================

  if (activePage === 'analytics') {

    const highest =
      countryHistory.length
        ? countryHistory.reduce(
            (a, b) =>
              Number(
                b.tourist_arrivals ??
                b.arrivals ??
                0
              ) >
              Number(
                a.tourist_arrivals ??
                a.arrivals ??
                0
              )
                ? b
                : a
          )
        : null


    const lowest =
      countryHistory.length
        ? countryHistory.reduce(
            (a, b) =>
              Number(
                b.tourist_arrivals ??
                b.arrivals ??
                0
              ) <
              Number(
                a.tourist_arrivals ??
                a.arrivals ??
                0
              )
                ? b
                : a
          )
        : null


    return (
      <main className="lg:ml-[272px]">

        <div className="mx-auto max-w-[1500px] px-5 py-7 sm:px-8 lg:px-10 lg:py-9">

          <SectionTitle
            eyebrow="Historical trends"
            title="Explore tourist-arrival patterns"
            text="Study how tourist arrivals have changed over time and compare future tourism outlooks."
            icon={BarChart3}
          />


          {/* HISTORICAL GRAPH */}

          <section className="soft-card p-5 sm:p-6">

            <div className="flex items-start justify-between gap-3">

              <div>

                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.16em] text-accent">

                  <TrendingUp size={14} />

                  Historical activity

                </div>


                <h3 className="mt-2 font-display text-lg font-bold text-ink">
                  Tourist arrivals over time
                </h3>


                <p className="mt-1 text-xs text-ink-soft">

                  {result?.country
                    ? `Selected country: ${result.country}`
                    : 'Generate a forecast to load country history.'}

                </p>

              </div>


              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">

                <LineChartIcon size={18} />

              </span>

            </div>


            {historyLoading ? (

              <div className="flex h-[330px] items-center justify-center">

                <Loader2
                  className="animate-spin text-accent"
                />

              </div>

            ) : historyError ? (

              <div className="flex h-[330px] items-center justify-center text-sm text-signal-high">

                {historyError}

              </div>

            ) : countryHistory.length ? (

              <div className="mt-5 h-[330px]">

                <ResponsiveContainer
                  width="100%"
                  height="100%"
                >

                  <LineChart
                    data={countryHistory}
                  >

                    <CartesianGrid
                      strokeDasharray="3 3"
                    />

                    <XAxis
                      dataKey="year"
                      tick={{ fontSize: 11 }}
                    />

                    <YAxis
                      tick={{ fontSize: 11 }}
                    />

                    <Tooltip />

                    <Line
                      type="monotone"
                      dataKey="tourist_arrivals"
                      name="Tourist arrivals"
                      stroke="#0C6E6B"
                      strokeWidth={3}
                      dot={false}
                      activeDot={{ r: 5 }}
                    />

                  </LineChart>

                </ResponsiveContainer>

              </div>

            ) : (

              <EmptyAnalytics
                onPredict={() =>
                  onNavigate('prediction')
                }
              />

            )}

          </section>


          {/* HISTORY STATS */}

          {countryHistory.length > 0 && (

            <section className="mt-6 grid gap-4 md:grid-cols-3">

              <StatCard
                icon={TrendingUp}
                label="Highest arrivals"
                value={
                  highest
                    ? formatMillions(
                        highest.tourist_arrivals ??
                        highest.arrivals
                      )
                    : 'N/A'
                }
                note={
                  highest
                    ? `Year ${highest.year}`
                    : ''
                }
              />


              <StatCard
                icon={TrendingDown}
                label="Lowest arrivals"
                value={
                  lowest
                    ? formatMillions(
                        lowest.tourist_arrivals ??
                        lowest.arrivals
                      )
                    : 'N/A'
                }
                note={
                  lowest
                    ? `Year ${lowest.year}`
                    : ''
                }
              />


              <StatCard
                icon={History}
                label="Historical period"
                value="Through 2024"
                note="Historical tourist-arrival flow."
              />

            </section>

          )}


          {/* TOP 3 */}

          <section className="mt-8">

            <div className="mb-4">

              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.16em] text-accent">

                <Medal size={14} />

                Forecast ranking

              </div>


              <h3 className="mt-2 font-display text-xl font-bold text-ink">
                Top 3 countries
              </h3>


              <p className="mt-1 text-sm text-ink-soft">
                Countries ranked by predicted 2025 tourist arrivals.
              </p>

            </div>


            {topCountriesLoading ? (

              <div className="soft-card flex h-[220px] items-center justify-center">

                <Loader2
                  className="animate-spin text-accent"
                />

              </div>

            ) : topCountriesError ? (

              <div className="soft-card p-6 text-sm text-signal-high">
                {topCountriesError}
              </div>

            ) : topCountries.length ? (

              <div className="grid gap-5 md:grid-cols-3">

                {topCountries
                  .slice(0, 3)
                  .map(
                    (country, index) => (

                      <div
                        key={country.country}
                        className={[
                          'soft-card relative overflow-hidden p-6 text-center',
                          index === 0
                            ? 'border-accent/30 bg-accent-soft/20'
                            : '',
                        ].join(' ')}
                      >

                        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft text-lg">

                          {index === 0
                            ? '🥇'
                            : index === 1
                              ? '🥈'
                              : '🥉'}

                        </div>


                        <p className="mt-4 font-display text-xl font-bold text-ink">
                          {country.country}
                        </p>


                        <p className="mt-2 text-xs font-medium text-ink-soft">
                          2025 Predicted Arrivals
                        </p>


                        <p className="mt-1 font-display text-2xl font-bold text-accent">
                          {formatMillions(
                            country.predicted_arrivals
                          )}
                        </p>


                        <span className="mt-4 inline-flex rounded-full bg-canvas px-3 py-1 text-[10px] font-bold text-ink-soft">
                          Rank #{index + 1}
                        </span>

                      </div>

                    )
                  )}

              </div>

            ) : (

              <EmptyAnalytics
                onPredict={() =>
                  onNavigate('prediction')
                }
                compact
              />

            )}

          </section>


          {/* COMPARISON */}

          <section className="mt-8 soft-card p-5 sm:p-6">

            <SectionTitle
              eyebrow="Country comparison"
              title="Compare two tourism outlooks"
              text="Compare historical arrivals and 2025 forecasts for two countries."
              icon={Globe2}
            />


            <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-end">

              <CountryInput
                label="Country A"
                value={countryA}
                setValue={setCountryA}
              />


              <div className="hidden h-14 min-w-[92px] flex-col items-center justify-center rounded-2xl border border-accent/20 bg-accent-soft px-3 text-center md:flex">

                <span className="text-[9px] font-bold uppercase tracking-[.14em] text-accent">
                  Compare
                </span>

                <span className="mt-0.5 text-xs font-extrabold text-ink">
                  Outlook
                </span>

              </div>


              <CountryInput
                label="Country B"
                value={countryB}
                setValue={setCountryB}
              />

            </div>


            <div className="mt-4 flex flex-wrap items-center gap-3">

              <button
                type="button"
                onClick={handleCompare}
                disabled={
                  !countryA ||
                  !countryB ||
                  countryA === countryB ||
                  compareLoading
                }
                className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-bold text-white transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-45"
              >

                {compareLoading ? (

                  <Loader2
                    size={15}
                    className="animate-spin"
                  />

                ) : (

                  <Globe2 size={15} />

                )}

                {compareLoading
                  ? 'Comparing...'
                  : 'Compare countries'}

              </button>


              {compareError && (

                <span className="text-xs font-semibold text-signal-high">
                  {compareError}
                </span>

              )}

            </div>


            {comparison ? (

              <ComparisonResult
                comparison={comparison}
              />

            ) : (

              <div className="mt-6 rounded-2xl border border-dashed border-border bg-canvas p-6 text-center">

                <Globe2
                  size={24}
                  className="mx-auto text-accent"
                />

                <p className="mt-3 text-sm font-semibold text-ink">
                  Compare two countries
                </p>

                <p className="mt-1 text-xs text-ink-soft">
                  Choose two countries above to compare their historical and 2025 tourism outlooks.
                </p>

              </div>

            )}

          </section>

        </div>

      </main>
    )
  }


  // ==========================================================
  // MODELS & HISTORY
  // ==========================================================

  return (
    <main className="lg:ml-[272px]">

      <div className="mx-auto max-w-[1500px] px-5 py-7 sm:px-8 lg:px-10 lg:py-9">

        <SectionTitle
          eyebrow="Models & history"
          title="Understand the forecasting workflow"
          text="Review model performance, understand the forecasting features and revisit your previous country forecasts."
          icon={BrainCircuit}
        />


        {/* MODELS */}

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">

          {[
            [
              'Linear Regression',
              'Baseline regression model',
              '01',
            ],

            [
              'Random Forest',
              'Selected final forecasting model',
              '02',
            ],

            [
              'Gradient Boosting',
              'Ensemble regression model',
              '03',
            ],

            [
              'ANN',
              'Neural network model',
              '04',
            ],

          ].map(
            ([name, desc, number]) => (

              <div
                key={name}
                className={[
                  'soft-card p-5',
                  name === 'Random Forest'
                    ? 'border-accent/30 bg-accent-soft/40'
                    : '',
                ].join(' ')}
              >

                <div className="flex items-center justify-between">

                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-accent shadow-sm">
                    <BrainCircuit size={17} />
                  </span>


                  <span className="font-display text-xs font-bold text-ink-faint">
                    MODEL {number}
                  </span>

                </div>


                <h3 className="mt-5 font-display text-base font-bold text-ink">
                  {name}
                </h3>


                <p className="mt-1.5 text-xs leading-5 text-ink-soft">
                  {desc}
                </p>


                {name === 'Random Forest' && (

                  <span className="mt-4 inline-flex rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold text-white">
                    Selected model
                  </span>

                )}

              </div>

            )
          )}

        </section>


        {/* MODEL PERFORMANCE */}

        <section className="mt-7 soft-card overflow-hidden">

          <div className="border-b border-border p-5 sm:p-6">

            <div className="flex items-center gap-2">

              <BarChart3
                size={18}
                className="text-accent"
              />

              <h3 className="font-display text-base font-bold text-ink">
                Model Performance
              </h3>

            </div>


            <p className="mt-1 text-xs text-ink-soft">
              Model evaluation metrics used to compare the trained models.
            </p>

          </div>


          {modelLoading ? (

            <div className="flex h-[220px] items-center justify-center">

              <Loader2
                className="animate-spin text-accent"
              />

            </div>

          ) : modelError ? (

            <div className="p-6 text-sm text-signal-high">
              {modelError}
            </div>

          ) : modelPerformance.length ? (

            <div className="overflow-x-auto">

              <table className="w-full min-w-[650px] text-left">

                <thead>

                  <tr className="border-b border-border text-[10px] uppercase tracking-[.12em] text-ink-faint">

                    <th className="px-5 py-4">
                      Model
                    </th>

                    <th className="px-5 py-4">
                      Test MAE
                    </th>

                    <th className="px-5 py-4">
                      Test RMSE
                    </th>

                    <th className="px-5 py-4">
                      Test R²
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {modelPerformance.map(
                    (model, index) => (

                      <tr
                        key={
                          model.Model ||
                          model.model ||
                          index
                        }
                        className={[
                          'border-b border-border last:border-0',

                          (
                            model.Model ||
                            model.model
                          ) === 'Random Forest'
                            ? 'bg-accent-soft/30'
                            : '',

                        ].join(' ')}
                      >

                        <td className="px-5 py-4 text-sm font-semibold text-ink">
                          {model.Model ||
                            model.model ||
                            'Model'}
                        </td>


                        <td className="px-5 py-4 text-sm text-ink-soft">
                          {formatNumber(
                            model['Test MAE'] ??
                            model.test_mae
                          )}
                        </td>


                        <td className="px-5 py-4 text-sm text-ink-soft">
                          {formatNumber(
                            model['Test RMSE'] ??
                            model.test_rmse
                          )}
                        </td>


                        <td className="px-5 py-4 text-sm font-bold text-ink">
                          {Number(
                            model['Test R2'] ??
                            model['Test R²'] ??
                            model.test_r2 ??
                            0
                          ).toFixed(3)}
                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          ) : (

            <div className="p-6 text-sm text-ink-soft">
              No model performance data available.
            </div>

          )}

        </section>


        {/* WHY RANDOM FOREST */}

        <section className="mt-7 rounded-[28px] border border-border bg-white p-6 sm:p-8">

          <div className="grid gap-6 lg:grid-cols-3">

            <div>

              <p className="text-[10px] font-bold uppercase tracking-[.16em] text-accent">
                Model selection
              </p>

              <h3 className="mt-2 font-display text-xl font-bold text-ink">
                Why Random Forest?
              </h3>

            </div>


            <div className="grid gap-3 sm:grid-cols-3 lg:col-span-2">

              <div className="rounded-2xl bg-canvas p-4">

                <span className="text-[10px] font-bold uppercase tracking-wider text-accent">
                  Performance
                </span>

                <p className="mt-2 text-xs font-bold text-ink">
                  Strong test performance
                </p>

                <p className="mt-1 text-[11px] leading-4 text-ink-soft">
                  Random Forest was selected as the final forecasting model after model evaluation.
                </p>

              </div>


              <div className="rounded-2xl bg-canvas p-4">

                <span className="text-[10px] font-bold uppercase tracking-wider text-accent">
                  Forecasting
                </span>

                <p className="mt-2 text-xs font-bold text-ink">
                  Handles non-linear patterns
                </p>

                <p className="mt-1 text-[11px] leading-4 text-ink-soft">
                  The ensemble model can learn relationships between country and historical arrival patterns.
                </p>

              </div>


              <div className="rounded-2xl bg-canvas p-4">

                <span className="text-[10px] font-bold uppercase tracking-wider text-accent">
                  Selection
                </span>

                <p className="mt-2 text-xs font-bold text-ink">
                  Final model
                </p>

                <p className="mt-1 text-[11px] leading-4 text-ink-soft">
                  The final Random Forest was trained using historical data through 2024.
                </p>

              </div>

            </div>

          </div>

        </section>


        {/* HOW FORECAST WORKS */}

        <section className="mt-7 soft-card p-6 sm:p-8">

          <div className="flex items-center gap-2">

            <History
              size={18}
              className="text-accent"
            />

            <h3 className="font-display text-base font-bold text-ink">
              How the forecast works
            </h3>

          </div>


          <p className="mt-2 text-sm leading-6 text-ink-soft">
            The model uses the selected country, forecast year and the previous three years of tourist arrivals as forecasting features.
          </p>


          <div className="mt-5 grid gap-3 sm:grid-cols-3">

            {[
              [
                'lag_1',
                'Previous year',
                '2024',
              ],

              [
                'lag_2',
                'Two years earlier',
                '2023',
              ],

              [
                'lag_3',
                'Three years earlier',
                '2022',
              ],

            ].map(
              ([lag, description, year]) => (

                <div
                  key={lag}
                  className="rounded-2xl bg-canvas p-4"
                >

                  <span className="text-[10px] font-bold uppercase tracking-wider text-accent">
                    {lag}
                  </span>

                  <p className="mt-2 text-xs font-bold text-ink">
                    {description}
                  </p>

                  <p className="mt-1 text-[11px] text-ink-soft">
                    For the 2025 forecast: {year} arrivals
                  </p>

                </div>

              )
            )}

          </div>

        </section>


        {/* FORECAST HISTORY */}

        <section className="mt-7 soft-card overflow-hidden">

          <div className="flex flex-col gap-4 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">

            <div>

              <div className="flex items-center gap-2">

                <Clock3
                  size={18}
                  className="text-accent"
                />

                <h3 className="font-display text-base font-bold text-ink">
                  Forecast history
                </h3>

              </div>


              <p className="mt-1 text-xs text-ink-soft">
                Your recent forecasts are stored locally in this browser.
              </p>

            </div>


            {history.length > 0 && (

              <button
                type="button"
                onClick={clearHistory}
                className="inline-flex items-center gap-1.5 self-start rounded-lg border border-border px-3 py-2 text-xs font-bold text-ink-soft transition hover:border-signal-high hover:text-signal-high sm:self-auto"
              >

                <Trash2 size={13} />

                Clear history

              </button>

            )}

          </div>


          {history.length === 0 ? (

            <div className="px-6 py-16 text-center">

              <Clock3
                size={28}
                className="mx-auto text-ink-faint"
              />

              <p className="mt-3 text-sm font-semibold text-ink">
                No forecasts yet
              </p>

              <p className="mt-1 text-xs text-ink-soft">
                Your recent 2025 forecasts will appear here.
              </p>

              <button
                type="button"
                onClick={() =>
                  onNavigate('prediction')
                }
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-xs font-bold text-white"
              >

                Make a forecast

                <ArrowRight size={14} />

              </button>

            </div>

          ) : (

            <div className="divide-y divide-border">

              {history.map((item) => (

                <div
                  key={item.id}
                  className="grid gap-4 p-5 sm:grid-cols-[1.2fr_.9fr_.7fr_auto] sm:items-center"
                >

                  <div>

                    <p className="font-display text-sm font-bold text-ink">
                      {item.country}
                    </p>

                    <p className="mt-1 text-[11px] text-ink-faint">
                      Forecast year: {item.year} · {item.date}
                    </p>

                  </div>


                  <div>

                    <p className="text-[10px] font-bold uppercase tracking-[.12em] text-ink-faint">
                      2025 Forecast
                    </p>

                    <p className="mt-1 font-display text-lg font-bold text-ink">
                      {formatMillions(
                        item.prediction
                      )}
                    </p>

                  </div>


                  <span className="w-fit rounded-full bg-accent-soft px-2.5 py-1 text-[10px] font-bold text-accent">
                    Random Forest
                  </span>


                  <CheckCircle2
                    size={18}
                    className="text-accent sm:justify-self-end"
                  />

                </div>

              ))}

            </div>

          )}

        </section>

      </div>

    </main>
  )
}


// ============================================================
// COUNTRY INPUT
// ============================================================

function CountryInput({
  label,
  value,
  setValue,
}) {
  return (
    <div>

      <label className="mb-1.5 block text-sm font-semibold text-ink">
        {label}
      </label>


      <select
        value={value}
        onChange={(e) =>
          setValue(e.target.value)
        }
        className="w-full rounded-xl border border-border bg-canvas px-3.5 py-3 text-sm text-ink outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/10"
      >

        <option value="">
          Select a country
        </option>


        {COUNTRIES.map((country) => (

          <option
            key={country}
            value={country}
          >
            {country}
          </option>

        ))}

      </select>

    </div>
  )
}


// ============================================================
// COMPARISON RESULT
// ============================================================

function ComparisonResult({
  comparison,
}) {
  const countryA =
    comparison?.country_a ||
    comparison?.countryA

  const countryB =
    comparison?.country_b ||
    comparison?.countryB


  if (!countryA || !countryB) {
    return (
      <div className="mt-6 rounded-2xl bg-canvas p-5 text-center text-sm text-signal-high">
        Comparison data could not be displayed.
      </div>
    )
  }


  const forecastA =
    Number(
      countryA.forecast_2025 ??
      countryA.predicted_arrivals ??
      0
    )

  const forecastB =
    Number(
      countryB.forecast_2025 ??
      countryB.predicted_arrivals ??
      0
    )


  const actualA =
    countryA.actual_2024 ??
    countryA.arrivals_2024

  const actualB =
    countryB.actual_2024 ??
    countryB.arrivals_2024


  let winnerText =
    'Both countries have the same predicted tourist arrivals.'


  if (forecastA > forecastB) {
    winnerText =
      `${countryA.country} has the higher predicted tourist arrivals.`
  } else if (forecastB > forecastA) {
    winnerText =
      `${countryB.country} has the higher predicted tourist arrivals.`
  }


  return (
    <div className="mt-6 grid gap-4 md:grid-cols-2">

      <ComparisonCard
        country={countryA.country}
        forecast={forecastA}
        actual={actualA}
      />


      <ComparisonCard
        country={countryB.country}
        forecast={forecastB}
        actual={actualB}
      />


      <div className="rounded-2xl border border-accent/15 bg-accent-soft p-4 text-center md:col-span-2">

        <p className="text-sm font-bold text-accent">
          {winnerText}
        </p>

      </div>

    </div>
  )
}


// ============================================================
// COMPARISON CARD
// ============================================================

function ComparisonCard({
  country,
  forecast,
  actual,
}) {
  return (
    <div className="rounded-2xl border border-border bg-canvas p-5">

      <p className="text-xs font-semibold uppercase tracking-[.12em] text-ink-faint">
        {country}
      </p>


      <p className="mt-3 font-display text-3xl font-bold text-ink">
        {formatMillions(forecast)}
      </p>


      <p className="mt-1 text-xs text-ink-soft">
        2025 predicted tourist arrivals
      </p>


      <div className="mt-4 border-t border-border pt-3">

        <p className="text-[10px] font-bold uppercase tracking-[.12em] text-ink-faint">
          2024 Actual
        </p>


        <p className="mt-1 text-lg font-semibold text-ink">
          {actual != null
            ? formatMillions(actual)
            : 'N/A'}
        </p>

      </div>

    </div>
  )
}


// ============================================================
// EMPTY ANALYTICS
// ============================================================

function EmptyAnalytics({
  onPredict,
  compact = false,
}) {
  return (
    <div
      className={
        compact
          ? 'flex min-h-[220px] flex-col items-center justify-center text-center'
          : 'flex h-[330px] flex-col items-center justify-center text-center'
      }
    >

      <LineChartIcon
        size={28}
        className="text-ink-faint"
      />


      <p className="mt-3 text-sm font-semibold text-ink">
        No country analytics yet
      </p>


      <p className="mt-1 max-w-sm text-xs leading-5 text-ink-soft">
        Generate a forecast first to load the selected country's historical arrivals.
      </p>


      <button
        type="button"
        onClick={onPredict}
        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-accent px-3 py-2 text-xs font-bold text-white"
      >

        Start forecast

        <ArrowRight size={13} />

      </button>

    </div>
  )
}