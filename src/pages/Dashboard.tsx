import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Page } from '../components/Layout'
import { Bars, Stat } from '../components/Bars'
import { useSession } from '../lib/SessionContext'
import { saveSession, sessionsForCode } from '../lib/storage'
import { fetchSessionsForCode, supabaseEnabled } from '../lib/supabase'
import { buildReport, CONDITION_LABEL, pct, signedPts } from '../lib/scoring'
import type { Session } from '../lib/types'

interface Badge {
  id: string
  title: string
  body: string
  icon: string
  earned: (s: Session[]) => boolean
}

const BADGES: Badge[] = [
  { id: 'first', title: 'First assessment', body: 'Completed your first session.', icon: '🎯', earned: (s) => s.length >= 1 },
  { id: 'return', title: 'Came back', body: 'Completed a second session.', icon: '🔁', earned: (s) => s.length >= 2 },
  { id: 'three', title: 'Three sessions', body: 'Now we can see a trend.', icon: '📈', earned: (s) => s.length >= 3 },
  {
    id: 'span7',
    title: 'Seven digits',
    body: 'Recalled a 7-digit sequence.',
    icon: '🔢',
    earned: (s) => s.some((x) => (buildReport(x).digitSpanMax ?? 0) >= 7),
  },
  {
    id: 'rehearse',
    title: 'Rehearsal pays off',
    body: 'Doorway + rehearsal beat plain doorway in a session.',
    icon: '🗣️',
    earned: (s) => s.some((x) => (buildReport(x).rehearsalBenefit ?? 0) > 0),
  },
  {
    id: 'sharp',
    title: 'Lure-proof',
    body: 'Zero false alarms in a session.',
    icon: '🛡️',
    earned: (s) => s.some((x) => buildReport(x).conditions.every((c) => c.falseAlarmRate === 0)),
  },
]

export function Dashboard() {
  const { code, setCode } = useSession()
  const [sessions, setSessions] = useState<Session[]>(() => (code ? sessionsForCode(code) : []))
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!code) return
    const local = sessionsForCode(code)
    setSessions(local)
    if (supabaseEnabled && local.length === 0) {
      setLoading(true)
      fetchSessionsForCode(code)
        .then((remote) => {
          remote.forEach(saveSession)
          setSessions(sessionsForCode(code))
        })
        .catch(() => {})
        .finally(() => setLoading(false))
    }
  }, [code])

  if (!code) return <Navigate to="/" replace />

  const reports = sessions.map((s) => ({ s, r: buildReport(s) }))
  const latest = reports[reports.length - 1]
  const avg = (xs: (number | null)[]) => {
    const v = xs.filter((x): x is number => x !== null)
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null
  }

  return (
    <Page>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
            Participant <span className="font-mono text-brand-600">{code}</span>
          </h1>
          <p className="mt-2 text-ink-500">
            {sessions.length === 0
              ? 'No completed sessions on this device yet.'
              : `${sessions.length} completed session${sessions.length > 1 ? 's' : ''}.`}
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/consent" className="btn-primary">
            New session
          </Link>
          <button className="btn-secondary" onClick={() => setCode(null)}>
            Switch code
          </button>
        </div>
      </div>

      {loading && <p className="mt-6 text-sm text-ink-500">Looking for your sessions…</p>}

      {latest && (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Sessions" value={String(sessions.length)} />
            <Stat
              label="Avg doorway cost"
              value={(() => {
                const v = avg(reports.map((x) => x.r.doorwayCost))
                return v === null ? '—' : signedPts(-v)
              })()}
              sub="Across all sessions"
            />
            <Stat
              label="Avg rehearsal benefit"
              value={(() => {
                const v = avg(reports.map((x) => x.r.rehearsalBenefit))
                return v === null ? '—' : signedPts(v)
              })()}
              sub="Across all sessions"
            />
            <Stat label="Best digit span" value={`${Math.max(...reports.map((x) => x.r.digitSpanMax ?? 0))}`} />
          </div>

          <section className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="card">
              <h2 className="text-lg font-bold">Object accuracy over time</h2>
              <p className="mb-4 text-sm text-ink-500">Doorway condition, each session.</p>
              <Bars
                rows={reports.map(({ s, r }, i) => ({
                  label: `Session ${i + 1}`,
                  value: r.conditions.find((c) => c.condition === 'doorway')?.accuracy ?? null,
                  hint: new Date(s.startedAt).toLocaleDateString(),
                }))}
                format={(v) => pct(v)}
              />
            </div>
            <div className="card">
              <h2 className="text-lg font-bold">Latest session by condition</h2>
              <p className="mb-4 text-sm text-ink-500">{new Date(latest.s.startedAt).toLocaleString()}</p>
              <Bars
                rows={latest.r.conditions.map((c) => ({ label: CONDITION_LABEL[c.condition], value: c.accuracy }))}
                format={(v) => pct(v)}
              />
            </div>
          </section>
        </>
      )}

      {/* Achievements */}
      <section className="mt-10">
        <p className="eyebrow">Achievements</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {BADGES.map((b) => {
            const on = b.earned(sessions)
            return (
              <div key={b.id} className={`card flex items-center gap-4 ${on ? '' : 'opacity-50 grayscale'}`}>
                <span className="text-3xl">{b.icon}</span>
                <div>
                  <p className="font-bold">{b.title}</p>
                  <p className="text-sm text-ink-500">{b.body}</p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* History */}
      <section className="mt-10">
        <p className="eyebrow">Past reports</p>
        {sessions.length === 0 ? (
          <div className="card mt-4 text-center text-ink-500">
            Complete a session to see your first report.
            <div className="mt-4">
              <Link to="/consent" className="btn-primary">
                Start now
              </Link>
            </div>
          </div>
        ) : (
          <ul className="mt-4 divide-y divide-ink-100 overflow-hidden rounded-2xl border border-ink-100 bg-white">
            {[...reports].reverse().map(({ s, r }, i) => (
              <li key={s.id}>
                <Link to={`/report/${s.id}`} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-ink-50">
                  <div>
                    <p className="font-semibold">Session {reports.length - i}</p>
                    <p className="text-sm text-ink-500">
                      {new Date(s.startedAt).toLocaleString()} · Grade {s.gradeBand}
                    </p>
                  </div>
                  <div className="flex gap-6 text-sm tabular-nums">
                    <span>
                      <span className="text-ink-500">Doorway cost </span>
                      <strong>{r.doorwayCost === null ? '—' : `${(r.doorwayCost * 100).toFixed(0)} pts`}</strong>
                    </span>
                    <span>
                      <span className="text-ink-500">Span </span>
                      <strong>{r.digitSpanMax ?? '—'}</strong>
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Page>
  )
}
