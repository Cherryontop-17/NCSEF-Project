import { useEffect } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { Page, Steps } from '../components/Layout'
import { Bars, Stat } from '../components/Bars'
import { getSession } from '../lib/storage'
import { buildReport, CONDITION_LABEL, ms, pct, signedPts } from '../lib/scoring'
import { buildRecommendations } from '../lib/recommendations'
import { useSession } from '../lib/SessionContext'

export function Report() {
  const { id } = useParams()
  const { code, session: active, resetSession } = useSession()
  const session = id ? getSession(id) : undefined
  // The just-finished session is saved; clear the in-progress copy.
  useEffect(() => {
    if (active && active.id === id) resetSession()
  }, [active, id, resetSession])
  if (!session) return <Navigate to="/dashboard" replace />
  // Participants see only their own results.
  if (code && session.participantCode !== code) return <Navigate to="/dashboard" replace />

  const r = buildReport(session)
  const recs = buildRecommendations(session, r)
  const a0 = r.attentionStart
  const a1 = r.attentionEnd

  const verdict =
    r.doorwayCost === null
      ? null
      : r.doorwayCost > 0.1
        ? 'The doorway cost you memory.'
        : r.doorwayCost < -0.1
          ? 'You actually did better after the doorway.'
          : 'The doorway barely affected you.'

  return (
    <Page>
      <Steps current={5} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Your report</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
            {verdict ?? 'Here is how it went'}
          </h1>
          <p className="mt-2 text-ink-500">
            Session {new Date(session.startedAt).toLocaleString()} · Grade {session.gradeBand} ·{' '}
            {r.durationMin !== null ? `${r.durationMin.toFixed(1)} min` : ''}
            {session.timedOut && ' · ended by the 20-minute cap'}
          </p>
        </div>
        <Link to="/dashboard" className="btn-secondary">
          Dashboard
        </Link>
      </div>

      <div className="mt-4 rounded-xl border border-accent-500/40 bg-accent-100 px-4 py-3 text-sm font-semibold text-ink-900">
        Not a medical or diagnostic tool. These numbers describe a short memory game, not you.
      </div>

      {/* Headline stats */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Stat
          label="Doorway cost"
          value={r.doorwayCost === null ? '—' : signedPts(-r.doorwayCost)}
          sub="Object accuracy: doorway vs. same room"
        />
        <Stat
          label="Rehearsal benefit"
          value={r.rehearsalBenefit === null ? '—' : signedPts(r.rehearsalBenefit)}
          sub="Saying your goal vs. plain doorway"
        />
        <Stat label="Digit span" value={r.digitSpanMax === null ? '—' : `${r.digitSpanMax} digits`} sub="Longest sequence recalled" />
        <Stat
          label="Fatigue signal"
          value={
            a0?.rtSdMs != null && a1?.rtSdMs != null ? `${a1.rtSdMs > a0.rtSdMs ? '+' : '−'}${Math.abs(((a1.rtSdMs - a0.rtSdMs) / a0.rtSdMs) * 100).toFixed(0)}%` : '—'
          }
          sub="Change in reaction-time consistency, start → end"
        />
        <Stat
          label="Left the page"
          value={r.focusLosses === 0 ? 'Never' : `${r.focusLosses}×`}
          sub={r.focusLosses === 0 ? 'You stayed on the tab the whole time' : `About ${Math.max(1, Math.round(r.awayMs / 1000))} s away in total`}
        />
      </div>

      {/* Doorway details */}
      <section className="mt-10 grid gap-6 lg:grid-cols-3">
        <div className="card">
          <h2 className="text-lg font-bold">Object memory by condition</h2>
          <p className="mb-4 text-sm text-ink-500">Correct answers to “Was this in the room?”</p>
          <Bars rows={r.conditions.map((c) => ({ label: CONDITION_LABEL[c.condition], value: c.accuracy, hint: `${c.trials} probes` }))} format={(v) => pct(v)} />
        </div>
        <div className="card">
          <h2 className="text-lg font-bold">False alarms on look-alikes</h2>
          <p className="mb-4 text-sm text-ink-500">Said “yes” to an object that was never there. Lower is better.</p>
          <Bars rows={r.conditions.map((c) => ({ label: CONDITION_LABEL[c.condition], value: c.falseAlarmRate }))} format={(v) => pct(v)} tone="bad" />
        </div>
        <div className="card">
          <h2 className="text-lg font-bold">Response time</h2>
          <p className="mb-4 text-sm text-ink-500">Average time to answer the object question.</p>
          <Bars rows={r.conditions.map((c) => ({ label: CONDITION_LABEL[c.condition], value: c.meanRtMs }))} max={Math.max(3000, ...r.conditions.map((c) => c.meanRtMs ?? 0))} format={(v) => ms(v)} tone="accent" />
        </div>
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card">
          <h2 className="text-lg font-bold">Number recall by condition</h2>
          <p className="mb-4 text-sm text-ink-500">The 4-digit number you carried through each trial.</p>
          <Bars rows={r.conditions.map((c) => ({ label: CONDITION_LABEL[c.condition], value: c.numberAccuracy }))} format={(v) => pct(v)} tone="good" />
        </div>
        <div className="card">
          <h2 className="text-lg font-bold">Attention: first vs. last block</h2>
          <p className="mb-4 text-sm text-ink-500">Green-circle task at the start and end of the session.</p>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wider text-ink-500">
                <th className="pb-2">Measure</th>
                <th className="pb-2">Start</th>
                <th className="pb-2">End</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100 tabular-nums">
              <tr><td className="py-2 font-semibold">Hits on green</td><td>{pct(a0?.goAccuracy ?? null)}</td><td>{pct(a1?.goAccuracy ?? null)}</td></tr>
              <tr><td className="py-2 font-semibold">Wrong presses on red</td><td>{pct(a0?.commissionErrorRate ?? null)}</td><td>{pct(a1?.commissionErrorRate ?? null)}</td></tr>
              <tr><td className="py-2 font-semibold">Average reaction time</td><td>{ms(a0?.meanRtMs ?? null)}</td><td>{ms(a1?.meanRtMs ?? null)}</td></tr>
              <tr><td className="py-2 font-semibold">Reaction-time variability</td><td>{ms(a0?.rtSdMs ?? null)}</td><td>{ms(a1?.rtSdMs ?? null)}</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Recommendations */}
      <section className="mt-10">
        <p className="eyebrow">Recommendations</p>
        <h2 className="mt-2 text-2xl font-bold">Based on your answers and results</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {recs.map((rec, i) => (
            <div key={rec.title} className="card flex gap-4">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-600 font-bold text-white">{i + 1}</span>
              <div>
                <h3 className="font-bold">{rec.title}</h3>
                <p className="mt-1 text-sm text-ink-700">{rec.body}</p>
                <p className="mt-2 text-xs text-ink-500">Why: {rec.basis}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <p className="mt-10 text-center text-xs text-ink-300">
        Keep your code <span className="font-mono">{session.participantCode}</span> to find this report again.
      </p>
    </Page>
  )
}
