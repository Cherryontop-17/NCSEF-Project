import { Navigate, useNavigate } from 'react-router-dom'
import { Page, Steps } from '../components/Layout'
import { useSession } from '../lib/SessionContext'
import type { GradeBand } from '../lib/types'

const BANDS: { band: GradeBand; label: string; sub: string }[] = [
  { band: '7-8', label: 'Grades 7–8', sub: 'Middle school' },
  { band: '9-10', label: 'Grades 9–10', sub: 'Early high school' },
  { band: '11-12', label: 'Grades 11–12', sub: 'Upper high school' },
]

export function GradeSelect() {
  const nav = useNavigate()
  const { code, consented, startSession } = useSession()
  if (!code) return <Navigate to="/" replace />
  if (!consented) return <Navigate to="/consent" replace />

  return (
    <Page narrow>
      <Steps current={1} />
      <p className="eyebrow">About you</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Which grade are you in?</h1>
      <p className="mt-2 text-ink-500">Everyone gets the same tasks. This only helps us compare groups.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {BANDS.map((b) => (
          <button
            key={b.band}
            className="card text-left transition hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-lg"
            onClick={() => {
              startSession(b.band)
              nav('/pre-survey')
            }}
          >
            <span className="text-2xl font-bold">{b.label}</span>
            <p className="mt-1 text-sm text-ink-500">{b.sub}</p>
          </button>
        ))}
      </div>
    </Page>
  )
}
