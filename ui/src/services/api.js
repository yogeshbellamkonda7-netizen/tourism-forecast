export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'


async function request(url, options = {}) {
  const response = await fetch(`${API_BASE_URL}${url}`, options)

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(error.detail || 'Backend request failed.')
  }

  return response.json()
}


// 2025 forecast for selected country
export function getForecast(country) {
  return request(
    `/forecast/${encodeURIComponent(country)}`
  )
}


// Historical arrivals for selected country
export function getCountryHistory(country) {
  return request(
    `/history/${encodeURIComponent(country)}`
  )
}


// Top 3 countries by 2025 forecast
export function getTopCountries() {
  return request('/top-countries')
}


// Compare two countries
export function compareCountries(countryA, countryB) {
  return request('/compare', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      country_a: countryA,
      country_b: countryB
    })
  })
}


// Model performance
export function getModelPerformance() {
  return request('/model-performance')
}


// Available countries
export function getCountries() {
  return request('/countries')
}