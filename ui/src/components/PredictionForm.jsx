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
    <div className="soft-card h-full p-6 sm:p-7 lg:p-8">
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
            'w-full rounded-xl border bg-canvas px-3.5 py-3 text-sm text-ink outline-none transition-colors',
            'focus:border-accent',
            error ? 'border-signal-high' : 'border-border',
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
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-bold text-white shadow-soft transition-all hover:-translate-y-0.5 hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-70"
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
  )
}