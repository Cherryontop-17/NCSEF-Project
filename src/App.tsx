import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { useCallback, useEffect, useState } from 'react'
import { Splash } from './components/Splash'
import { SessionProvider } from './lib/SessionContext'
import { Home } from './pages/Home'
import { Consent } from './pages/Consent'
import { GradeSelect } from './pages/GradeSelect'
import { PreSurvey } from './pages/PreSurvey'
import { Test } from './pages/Test'
import { PostSurvey } from './pages/PostSurvey'
import { Report } from './pages/Report'
import { Dashboard } from './pages/Dashboard'
import { Researcher } from './pages/Researcher'

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
    else window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

export default function App() {
  // Opening screen on every fresh page load, except when reloading in the middle of a test.
  const [splash, setSplash] = useState(() => !window.location.pathname.startsWith('/test'))
  const endSplash = useCallback(() => setSplash(false), [])
  return (
    <BrowserRouter>
      <SessionProvider>
        {splash && <Splash onDone={endSplash} />}
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/consent" element={<Consent />} />
          <Route path="/grade" element={<GradeSelect />} />
          <Route path="/pre-survey" element={<PreSurvey />} />
          <Route path="/test" element={<Test />} />
          <Route path="/post-survey" element={<PostSurvey />} />
          <Route path="/report/:id" element={<Report />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/researcher" element={<Researcher />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </SessionProvider>
    </BrowserRouter>
  )
}
