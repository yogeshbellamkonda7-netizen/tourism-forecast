import { useState } from 'react'
import {
  MapPin,
  Loader2,
  Sparkles,
  AlertCircle,
} from 'lucide-react'
import { COUNTRIES } from '../services/countries'

export default function PredictionForm({ onSubmit, isLoading }) {
  const [country, setCountry] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!COUNTRIES.includes(country)) {
      setError('Please select a valid country.')
      return
    }

    setError('')
    onSubmit(country)
  }

  return (
  <div className="soft-card relative overflow-hidden rounded-[28px] border border-[#d5e9e8] bg-gradient-to-br from-white via-[#f4fbfa] to-[#e3f4f2] p-8 shadow-[0_12px_35px_rgba(12,110,107,.08)]">

      {/* Decorative background shapes */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-[#7ccbc5]/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-48 w-48 rounded-full bg-[#9fc9e8]/20 blur-3xl" />

      <div className="relative">

        <h2 className="font-display text-xl font-bold text-ink">
          Tourist Arrival Forecast
        </h2>

        <p className="mt-2 text-sm leading-6 text-ink-soft">
          Select a country to forecast its tourist arrivals for 2025.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-6">

          <label
            htmlFor="country"
            className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-ink"
          >
            <MapPin size={14} className="text-accent" />
            Country
            <span className="text-signal-high">*</span>
          </label>

          <input
            id="country"
            type="text"
            list="country-options"
            value={country}
            onChange={(e) => {
              setCountry(e.target.value)
              setError('')
            }}
            placeholder="Type or select a country"
            autoComplete="off"
            className={[
              'w-full rounded-xl border-2 bg-white/75 px-3.5 py-3 text-sm text-ink outline-none backdrop-blur-sm transition-all duration-200',
              'placeholder:text-[#8ba1b8]',
              'focus:bg-white focus:shadow-[0_0_0_4px_rgba(20,130,125,0.10)]',
              error
                ? 'border-signal-high'
                : 'border-transparent focus:border-accent',
            ].join(' ')}
          />

          <datalist id="country-options">
            {COUNTRIES.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>

          {error && (
            <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-signal-high">
              <AlertCircle size={12} />
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-white shadow-[0_10px_24px_rgba(20,130,125,0.25)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent-dark hover:shadow-[0_14px_28px_rgba(20,130,125,0.32)] active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLoading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Generating forecast...
              </>
            ) : (
              <>
                <Sparkles size={16} />
                Predict 2025 Arrivals
              </>
            )}
          </button>

        </form>
      </div>
    </div>
  )
}