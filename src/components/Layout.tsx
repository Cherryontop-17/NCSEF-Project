import { Link, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useSession } from '../lib/SessionContext'

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2 font-bold tracking-tight">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-white shadow-md shadow-brand-600/30">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <rect x="7" y="3" width="10" height="18" rx="1.5" />
          <circle cx="14" cy="12.5" r="0.9" fill="currentColor" />
        </svg>
      </span>
      <span className={light ? 'text-white' : 'text-ink-900'}>RememberMe</span>
    </Link>
  )
}

export function Nav() {
  const { code } = useSession()
  const { pathname } = useLocation()
  const inTest = pathname.startsWith('/test')
  return (
    <header className="sticky top-0 z-40 border-b border-ink-100 bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo />
        {!inTest && (
          <nav className="flex items-center gap-1 text-sm font-semibold">
            <Link to="/dashboard" className="btn-ghost px-3 py-2">Dashboard</Link>
            {code ? (
              <span className="ml-2 rounded-full bg-brand-50 px-3 py-1.5 font-mono text-xs text-brand-700">{code}</span>
            ) : (
              <Link to="/#code" className="btn-primary px-4 py-2 text-sm">Start</Link>
            )}
          </nav>
        )}
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="mt-24 border-t border-ink-100 bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 md:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-3 text-sm text-ink-500">
            A student research instrument for the North Carolina Science &amp; Engineering Fair, Behavioral &amp; Social Sciences.
          </p>
        </div>
        <div className="text-sm text-ink-700">
          <p className="font-semibold text-ink-900">Privacy</p>
          <ul className="mt-2 space-y-1 text-ink-500">
            <li>No names, emails, schools, or IP addresses are collected.</li>
            <li>You are identified only by a random participant code.</li>
            <li>You can stop at any time by closing the page.</li>
          </ul>
        </div>
        <div className="text-sm text-ink-700">
          <p className="font-semibold text-ink-900">Important</p>
          <p className="mt-2 text-ink-500">
            RememberMe is not a medical or diagnostic tool. Results describe performance on short memory games and nothing more.
          </p>
          <Link to="/researcher" className="mt-3 inline-block text-xs text-ink-300 hover:text-ink-500">Researcher access</Link>
        </div>
      </div>
    </footer>
  )
}

export function Page({ children, narrow = false }: { children: ReactNode; narrow?: boolean }) {
  return (
    <div className="min-h-screen">
      <Nav />
      <main className={`mx-auto px-5 py-10 ${narrow ? 'max-w-2xl' : 'max-w-6xl'}`}>{children}</main>
    </div>
  )
}

export function Steps({ current }: { current: number }) {
  const steps = ['Consent', 'Grade', 'Check-in', 'Test', 'Wrap-up', 'Report']
  return (
    <ol className="mb-8 flex flex-wrap items-center gap-2 text-xs font-semibold">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span
            className={`grid h-6 w-6 place-items-center rounded-full ${
              i < current ? 'bg-good-600 text-white' : i === current ? 'bg-brand-600 text-white' : 'bg-ink-100 text-ink-500'
            }`}
          >
            {i < current ? '✓' : i + 1}
          </span>
          <span className={i === current ? 'text-ink-900' : 'text-ink-500'}>{s}</span>
          {i < steps.length - 1 && <span className="mx-1 h-px w-4 bg-ink-300" />}
        </li>
      ))}
    </ol>
  )
}
