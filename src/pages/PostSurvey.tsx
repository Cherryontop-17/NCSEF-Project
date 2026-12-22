import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Page, Steps } from '../components/Layout'
import { Likert, YesNo } from '../components/Likert'
import { useSession } from '../lib/SessionContext'
import { finalizeSession } from '../lib/storage'

const OPTIONS: { id: string; label: string }[] = [
  { id: 'phone', label: 'My phone or another device' },
  { id: 'noise', label: 'Noise around me' },
  { id: 'mind_wandering', label: 'My mind wandered' },
  { id: 'tired', label: 'I felt tired' },
  { id: 'too_hard', label: 'It was too hard' },
  { id: 'too_easy', label: 'It was too easy' },
  { id: 'other', label: 'Something else' },
]

export function PostSurvey() {
  const nav = useNavigate()
  const { session, setPost } = useSession()
  const [picked, setPicked] = useState<string[]>([])
  const [other, setOther] = useState('')
  const [multi, setMulti] = useState<boolean | null>(null)
  const [difficulty, setDifficulty] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState('')

  if (!session) return <Navigate to="/" replace />
  if (!session.completedAt) return <Navigate to="/test" replace />

  const toggle = (id: string) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))

  const ready = multi !== null && difficulty !== null

  const submit = async () => {
    setSaving(true)
    const post = { distractions: picked, distractionOther: other.trim(), multitasking: multi!, difficulty: difficulty! }
    setPost(post)
    const final = { ...session, post }
    const r = await finalizeSession(final)
    if (!r.synced) setErr(`Saved on this device, but cloud sync failed: ${r.error ?? 'unknown error'}`)
    nav(`/report/${final.id}`, { replace: true })
  }

  return (
    <Page narrow>
      <Steps current={4} />
      <p className="eyebrow">Wrap-up · 1 minute</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">
        {session.timedOut ? 'Time is up. Nice work.' : 'Done! A few last questions.'}
      </h1>
      <p className="mt-2 text-ink-500">Your answers here shape the recommendations in your report.</p>

      <div className="mt-8 space-y-6">
        <div className="card">
          <label className="label">What made you lose focus? Pick all that apply.</label>
          <div className="grid gap-2 sm:grid-cols-2">
            {OPTIONS.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => toggle(o.id)}
                className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${
                  picked.includes(o.id)
                    ? 'border-brand-600 bg-brand-50 text-brand-700'
                    : 'border-ink-300 bg-white text-ink-700 hover:border-brand-500'
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
          {picked.includes('other') && (
            <input className="input mt-3" placeholder="Tell us what" value={other} onChange={(e) => setOther(e.target.value)} />
          )}
        </div>
        <div className="card">
          <label className="label">Were you doing anything else while taking the test?</label>
          <YesNo value={multi} onChange={setMulti} />
        </div>
        <div className="card">
          <label className="label">How difficult was the test overall?</label>
          <Likert value={difficulty} onChange={setDifficulty} low="Very easy" high="Very hard" />
        </div>
      </div>

      {err && <p className="mt-4 rounded-xl bg-accent-100 p-3 text-sm text-ink-900">{err}</p>}

      <button className="btn-primary mt-8 w-full py-4 text-lg" disabled={!ready || saving} onClick={submit}>
        {saving ? 'Saving…' : 'See my report'}
      </button>
    </Page>
  )
}
