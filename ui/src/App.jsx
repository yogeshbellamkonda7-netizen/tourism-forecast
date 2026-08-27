import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import Footer from './components/Footer'

const VALID_PAGES = [
  'home',
  'prediction',
  'analytics',
  'models',
]

function getPageFromHash() {
  const value = window.location.hash
    .replace('#', '')
    .toLowerCase()

  if (value === 'predict') return 'prediction'
  if (value === 'history') return 'analytics'
  if (value === 'model') return 'models'

  return VALID_PAGES.includes(value)
    ? value
    : 'home'
}

export default function App() {
  const [page, setPage] = useState(getPageFromHash)

  useEffect(() => {
    const onHashChange = () =>
      setPage(getPageFromHash())

    window.addEventListener(
      'hashchange',
      onHashChange
    )

    return () =>
      window.removeEventListener(
        'hashchange',
        onHashChange
      )
  }, [])

  const navigate = (nextPage) => {
    const safePage = VALID_PAGES.includes(nextPage)
      ? nextPage
      : 'home'

    window.location.hash = safePage
    setPage(safePage)

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  return (
    <div className="min-h-screen bg-canvas">
      <Navbar
        activePage={page}
        onNavigate={navigate}
      />

      <Dashboard
        activePage={page}
        onNavigate={navigate}
      />

      <Footer />
    </div>
  )
}