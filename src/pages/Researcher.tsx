import { useState } from 'react'
import { Page } from '../components/Layout'
import { loadSessions, clearAllLocalData } from '../lib/storage'
import { fetchAllSessions, supabaseEnabled } from '../lib/supabase'
import { sessionsToCsv, downloadText } from '../lib/csv'
import { buildReport, CONDITION_LABEL, CONDITIONS, pct } from '../lib/scoring'
import type { Session } from '../lib/types'

const PASSWORD = (import.meta.env.VITE_RESEARCHER_PASSWORD as string | undefined) || 'change-me'

export function Researcher() {
  const [pw, setPw] = useState('')
  const [ok, setOk] = useState(false)
  const [err, setErr] = useState('')
  const [source, setSource] = useState<'local' | 'cloud'>(supabaseEnabled ? 'cloud' : 'local')
  const [sessions, setSessions] = useState<Session[]>([])
  const [loading, setLoading] = useState(false)

  const load = async (src: 'local' | 'cloud') => {
    setLoading(true)
    setErr('')
    try {
      const data = src === 'local' ? loadSessions().filter((s) => s.completedAt) : await fetchAllSessions(pw)
      setSessions(data.sort((a, b) => a.startedAt.localeCompare(b.startedAt)))
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Failed to load')
    } finally {
      setLoading(false)
    }
  }

  const unlock = async () => {
    if (pw !== PASSWORD) {
      setErr('Wrong password.')
      return
    }
    setOk(true)
    await load(source)
  }

  if (!ok) {
    return (
      <Page narrow>
        <p className="eyebrow">Researcher access</p>
        <h1 className="mt-2 text-3xl font-bold">Data export</h1>
        <div className="card mt-6">
          <label className="label">Password</label>
          <input
            type="password"
            className="input"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && unlock()}
          />
          {err && <p className="mt-2 text-sm text-bad-600">{err}</p>}
          <button className="btn-primary mt-4" onClick={unlock}>
            Unlock
          </button>
          <p className="mt-4 text-xs text-ink-500">
            Exports contain anonymous participant codes and trial-level responses only. No identifying information is
            ever stored.
          </p>
        </div>
      </Page>
    )
  }

  const totalTrials = sessions.reduce((a, s) => a + s.trials.length, 0)
  const byBand = ['7-8', '9-10', '11-12'].map((b) => ({ b, n: sessions.filter((s) => s.gradeBand === b).length }))
  const reports = sessions.map(buildReport)
  const groupMean = (cond: (typeof CONDITIONS)[number]) => {
    const v = reports.map((r) => r.conditions.find((c) => c.condition === cond)?.accuracy ?? null).filter((x): x is number => x !== null)
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null
  }

  return (
    <Page>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Researcher access</p>
          <h1 className="mt-2 text-3xl font-bold">Data export</h1>
          <p className="mt-2 text-ink-500">
            Source:{' '}
            <select
              className="rounded-lg border border-ink-300 px-2 py-1 text-sm"
              value={source}
              onChange={(e) => {
                const v = e.target.value as 'local' | 'cloud'
                setSource(v)
                load(v)
              }}
            >
              <option value="local">This device (local storage)</option>
              <option value="cloud" disabled={!supabaseEnabled}>
                Cloud (Supabase){supabaseEnabled ? '' : ' — not configured'}
              </option>
            </select>
          </p>
        </div>
        <div className="flex gap-2">
          <button
            className="btn-primary"
            disabled={!sessions.length}
            onClick={() => downloadText(`rememberme_trials_${new Date().toISOString().slice(0, 10)}.csv`, sessionsToCsv(sessions))}
          >
            Download CSV ({totalTrials} rows)
          </button>
          <button
            className="btn-secondary"
            disabled={!sessions.length}
            onClick={() => downloadText(`rememberme_sessions_${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(sessions, null, 2), 'application/json')}
          >
            JSON
          </button>
        </div>
      </div>

      {err && <p className="mt-4 rounded-xl bg-bad-100 p-3 text-sm text-bad-600">{err}</p>}
      {loading && <p className="mt-4 text-sm text-ink-500">Loading…</p>}

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card"><p className="text-xs font-bold uppercase text-ink-500">Sessions</p><p className="text-3xl font-bold">{sessions.length}</p></div>
        <div className="card"><p className="text-xs font-bold uppercase text-ink-500">Trial rows</p><p className="text-3xl font-bold">{totalTrials}</p></div>
        <div className="card"><p className="text-xs font-bold uppercase text-ink-500">Participants</p><p className="text-3xl font-bold">{new Set(sessions.map((s) => s.participantCode)).size}</p></div>
        <div className="card">
          <p className="text-xs font-bold uppercase text-ink-500">By grade band</p>
          <p className="mt-1 text-sm">{byBand.map((x) => `${x.b}: ${x.n}`).join(' · ')}</p>
        </div>
      </div>

      <div className="card mt-6">
        <h2 className="text-lg font-bold">Group mean object accuracy</h2>
        <table className="mt-3 w-full text-sm">
          <tbody className="divide-y divide-ink-100">
            {CONDITIONS.map((c) => (
              <tr key={c}>
                <td className="py-2 font-semibold">{CONDITION_LABEL[c]}</td>
                <td className="py-2 text-right font-mono">{pct(groupMean(c), 1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card mt-6 overflow-x-auto">
        <h2 className="text-lg font-bold">Sessions</h2>
        <table className="mt-3 w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-ink-500">
            <tr>
              <th className="pb-2 pr-4">Code</th>
              <th className="pb-2 pr-4">Grade</th>
              <th className="pb-2 pr-4">Started</th>
              <th className="pb-2 pr-4">Trials</th>
              <th className="pb-2 pr-4">Same</th>
              <th className="pb-2 pr-4">Door</th>
              <th className="pb-2 pr-4">Door+R</th>
              <th className="pb-2 pr-4">Timed out</th>
              <th className="pb-2 pr-4" title="Times the participant left the page / seconds away">Away</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100 font-mono text-xs">
            {sessions.map((s, i) => {
              const r = reports[i]
              const acc = (c: (typeof CONDITIONS)[number]) => pct(r.conditions.find((x) => x.condition === c)?.accuracy ?? null)
              return (
                <tr key={s.id}>
                  <td className="py-2 pr-4">{s.participantCode}</td>
                  <td className="py-2 pr-4">{s.gradeBand}</td>
                  <td className="py-2 pr-4">{new Date(s.startedAt).toLocaleString()}</td>
                  <td className="py-2 pr-4">{s.trials.length}</td>
                  <td className="py-2 pr-4">{acc('same_room')}</td>
                  <td className="py-2 pr-4">{acc('doorway')}</td>
                  <td className="py-2 pr-4">{acc('doorway_rehearsal')}</td>
                  <td className="py-2 pr-4">{s.timedOut ? 'yes' : 'no'}</td>
                  <td className="py-2 pr-4">{r.focusLosses ? `${r.focusLosses}× / ${Math.round(r.awayMs / 1000)}s` : '—'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {source === 'local' && (
        <div className="mt-10 rounded-2xl border border-bad-600/30 p-5">
          <p className="font-bold text-bad-600">Danger zone</p>
          <p className="mt-1 text-sm text-ink-500">Delete all sessions stored on this device. Download the CSV first.</p>
          <button
            className="btn-secondary mt-3 border-bad-600/40 text-bad-600"
            onClick={() => {
              if (confirm('Delete ALL local session data on this device? This cannot be undone.')) {
                clearAllLocalData()
                setSessions([])
              }
            }}
          >
            Clear local data
          </button>
        </div>
      )}
    </Page>
  )
}
