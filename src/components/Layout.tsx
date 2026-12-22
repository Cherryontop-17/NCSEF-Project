import { Link, useLocation } from 'react-router-dom'
import { useEffect, useState, type ReactNode } from 'react'
import { getTheme, resolveTheme, setTheme, watchSystemTheme, type Theme } from '../lib/theme'
import { useSession } from '../lib/SessionContext'

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5 font-bold tracking-tight">
      <span className={`grid h-9 w-9 place-items-center rounded-lg border-2 ${light ? 'border-white bg-white text-ink-950' : 'border-ink-900 bg-ink-900 text-white'}`}>
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16" />
          <path d="M3 21h18" />
          <path d="M9 21V9h6" />
          <circle cx="12.5" cy="14" r="0.9" fill="currentColor" />
        </svg>
      </span>
      <span className={`display text-xl ${light ? 'text-white' : 'text-ink-950'}`}>RememberMe</span>
    </Link>
  )
}

export function ThemeToggle({ className = '' }: { className?: string }) {
  const [theme, setThemeState] = useState<Theme>(() => getTheme())
  const [resolved, setResolved] = useState<'light' | 'dark'>(() => resolveTheme(getTheme()))
  useEffect(() => watchSystemTheme(), [])
  useEffect(() => {
    const obs = new MutationObserver(() => setResolved(document.documentElement.classList.contains('dark') ? 'dark' : 'light'))
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => obs.disconnect()
  }, [])
  const next: Theme = resolved === 'dark' ? 'light' : 'dark'
  return (
    <button
      type="button"
      onClick={() => {
        setTheme(next)
        setThemeState(next)
      }}
      aria-label={`Switch to ${next} mode`}
      title={`${resolved === 'dark' ? 'Dark' : 'Light'} mode${theme === 'system' ? ' (system)' : ''}. Click for ${next}.`}
      className={`grid h-10 w-10 place-items-center rounded-lg border-2 border-ink-900 text-ink-900 transition hover:bg-ink-900 hover:text-white ${className}`}
    >
      {resolved === 'dark' ? (
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
        </svg>
      )}
    </button>
  )
}

const LINKS = [
  { to: '/#start', label: 'Start here' },
  { to: '/#how', label: 'How it works' },
  { to: '/#science', label: 'The science' },
  { to: '/dashboard', label: 'Dashboard' },
]

export function Nav() {
  const { code } = useSession()
  const { pathname, hash } = useLocation()
  const [open, setOpen] = useState(false)
  const inTest = pathname.startsWith('/test')
  const active = (to: string) => (to.includes('#') ? pathname === '/' && hash === to.slice(1) : pathname === to)
  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink-900 bg-paper-50/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo />
        {!inTest && (
          <>
            <nav className="hidden items-center gap-7 text-sm font-semibold text-ink-700 md:flex">
              {LINKS.map((l) => (
                <Link
                  key={l.to}
                  to={l.to}
                  className={`border-b-2 pb-0.5 transition hover:border-ink-900 hover:text-ink-950 ${active(l.to) ? 'border-ink-900 text-ink-950' : 'border-transparent'}`}
                >
                  {l.label}
                </Link>
              ))}
            </nav>
            <div className="flex items-center gap-2">
              {code ? (
                <span className="hidden rounded-full border-2 border-ink-900 px-3 py-1 font-mono text-xs font-bold text-ink-900 sm:inline">{code}</span>
              ) : null}
              <ThemeToggle />
              <Link to={code ? '/consent' : '/#start'} className="btn-primary px-4 py-2 text-sm">
                {code ? 'New session' : 'Start'}
              </Link>
              <button
                aria-label="Menu"
                aria-expanded={open}
                className="grid h-10 w-10 place-items-center rounded-lg border-2 border-ink-900 md:hidden"
                onClick={() => setOpen((o) => !o)}
              >
                <span className="space-y-1.5">
                  <span className="block h-0.5 w-5 bg-ink-900" />
                  <span className="block h-0.5 w-5 bg-ink-900" />
                  <span className="block h-0.5 w-5 bg-ink-900" />
                </span>
              </button>
            </div>
          </>
        )}
      </div>
      {open && !inTest && (
        <nav className="border-t-2 border-ink-900 bg-paper-50 px-5 py-3 md:hidden">
          {LINKS.map((l) => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="block py-2.5 text-base font-semibold text-ink-900">
              {l.label}
            </Link>
          ))}
          {code && <p className="mt-2 font-mono text-xs text-ink-500">Signed in as {code}</p>}
        </nav>
      )}
    </header>
  )
}

export function Footer() {
  return (
    <footer className="mt-24 border-t-2 border-ink-900 bg-paper-100">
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
