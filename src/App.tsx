import { Link, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { Download } from './pages/Download'
import { Compare } from './pages/Compare'
import { Home } from './pages/Home'
import { HowItWorks } from './pages/HowItWorks'
import { Pricing } from './pages/Pricing'
import { Privacy } from './pages/Privacy'
import { Results } from './pages/Results'
import { Security } from './pages/Security'
import { Survey } from './pages/Survey'
import { Terms } from './pages/Terms'

function NotFound() {
  return (
    <section className="page narrow">
      <h1>Nothing on the tape here</h1>
      <p>That page doesn't exist. <Link to="/">Go back home</Link>.</p>
    </section>
  )
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="how-it-works" element={<HowItWorks />} />
        <Route path="security" element={<Security />} />
        <Route path="compare" element={<Compare />} />
        <Route path="pricing" element={<Pricing />} />
        <Route path="download" element={<Download />} />
        <Route path="survey" element={<Survey />} />
        <Route path="results" element={<Results />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="terms" element={<Terms />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
