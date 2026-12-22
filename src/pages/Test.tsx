import { useCallback, useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Logo, ThemeToggle } from '../components/Layout'
import { useSession } from '../lib/SessionContext'
import { TEST_CAP_MS, type TaskName, type TrialRecord } from '../lib/types'
import { DigitSpan } from '../tasks/DigitSpan'
import { GoNoGo } from '../tasks/GoNoGo'
import { DoorwayTask } from '../tasks/DoorwayTask'

const ORDER: TaskName[] = ['attention_start', 'digit_span', 'doorway', 'attention_end']
const LABEL: Record<TaskName, string> = {
  attention_start: 'Attention',
  digit_span: 'Numbers',
  doorway: 'Doorway',
  attention_end: 'Attention',
}

function fmt(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export function Test() {
  const nav = useNavigate()
  const { session, addTrials, markStarted, markTestDone } = useSession()
  const [step, setStep] = useState(0)
  const [remaining, setRemaining] = useState(TEST_CAP_MS)
  const startRef = useRef<number | null>(null)
  const finished = useRef(false)
  const stepRef = useRef(0)
  useEffect(() => {
    stepRef.current = step
  }, [step])
  const awayRef = useRef<{ since: number; at: string; via: 'hidden' | 'blur' } | null>(null)
  const [focusLosses, setFocusLosses] = useState(0)
  const [toast, setToast] = useState<string | null>(null)

  const finish = useCallback(
    (timedOut: boolean) => {
      if (finished.current) return
      finished.current = true
      markTestDone(timedOut)
      nav('/post-survey', { replace: true })
    },
    [markTestDone, nav],
  )

  // Clock starts when the test page mounts.
  useEffect(() => {
    if (!session) return
    if (startRef.current === null) {
      startRef.current = performance.now()
      markStarted()
    }
    const id = setInterval(() => {
      const left = TEST_CAP_MS - (performance.now() - (startRef.current ?? 0))
      setRemaining(left)
      if (left <= 0) finish(true)
    }, 250)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finish])

  // Track every time the participant leaves the page: tab switch, app switch, or window blur.
  // Each departure is logged as one 'focus_loss' row so it exports with the rest of the data.
  useEffect(() => {
    const leave = (via: 'hidden' | 'blur') => {
      if (awayRef.current || finished.current) return
      awayRef.current = { since: performance.now(), at: new Date().toISOString(), via }
    }
    const back = () => {
      const a = awayRef.current
      if (!a || document.visibilityState === 'hidden') return
      awayRef.current = null
      const awayMs = Math.round(performance.now() - a.since)
      if (awayMs < 300) return // ignore flickers, e.g. a notification stealing focus for an instant
      const task = ORDER[stepRef.current]
      setFocusLosses((n) => {
        addTrials([
          {
            task,
            trialIndex: n,
            condition: null,
            stimulus: a.via,
            itemType: 'focus_loss',
            response: LABEL[task],
            correct: null,
            rtMs: awayMs,
            timestamp: a.at,
            extra: {
              returned_at: new Date().toISOString(),
              away_ms: awayMs,
              elapsed_test_ms: Math.round(performance.now() - (startRef.current ?? performance.now())),
            },
          },
        ])
        return n + 1
      })
      setToast(`You were away for ${awayMs < 1000 ? 'a moment' : `${Math.round(awayMs / 1000)} s`}. Noted, no penalty. Try to stay on this tab.`)
      window.setTimeout(() => setToast(null), 5000)
    }
    const onVis = () => (document.visibilityState === 'hidden' ? leave('hidden') : back())
    const onBlur = () => leave('blur')
    document.addEventListener('visibilitychange', onVis)
    window.addEventListener('blur', onBlur)
    window.addEventListener('focus', back)
    return () => {
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('blur', onBlur)
      window.removeEventListener('focus', back)
    }
  }, [addTrials])

  if (!session) return <Navigate to="/grade" replace />
  if (!session.pre) return <Navigate to="/pre-survey" replace />

  const onTaskDone = (trials: TrialRecord[]) => {
    addTrials(trials)
    if (step + 1 >= ORDER.length) finish(false)
    else setStep(step + 1)
  }

  const task = ORDER[step]
  const low = remaining < 3 * 60 * 1000

  return (
    <div className="min-h-screen bg-paper-50">
      <header className="sticky top-0 z-40 border-b border-ink-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Logo />
          <ol className="hidden items-center gap-2 text-xs font-semibold sm:flex">
            {ORDER.map((t, i) => (
              <li
                key={t + i}
                className={`rounded-full px-3 py-1 ${
                  i < step ? 'bg-good-100 text-good-600' : i === step ? 'bg-brand-600 text-white' : 'bg-ink-100 text-ink-500'
                }`}
              >
                {LABEL[t]}
              </li>
            ))}
          </ol>
          <div className="flex items-center gap-2">
            {focusLosses > 0 && (
              <span className="hidden rounded-full bg-accent-100 px-3 py-1 font-mono text-xs font-bold text-ink-900 sm:inline" title="Times you left this page">
                away ×{focusLosses}
              </span>
            )}
            <div
              className={`rounded-xl px-3 py-1.5 font-mono text-lg font-bold tabular-nums ${
                low ? 'bg-bad-100 text-bad-600' : 'bg-ink-100 text-ink-900'
              }`}
              aria-label="Time remaining"
            >
              {fmt(remaining)}
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10">
        {task === 'attention_start' && <GoNoGo key="a0" task="attention_start" onDone={onTaskDone} />}
        {task === 'digit_span' && <DigitSpan key="ds" onDone={onTaskDone} />}
        {task === 'doorway' && <DoorwayTask key="dw" onDone={onTaskDone} />}
        {task === 'attention_end' && <GoNoGo key="a1" task="attention_end" onDone={onTaskDone} />}

        {toast && (
          <div role="status" className="anim-pop fixed bottom-6 left-1/2 z-50 w-[min(92vw,28rem)] -translate-x-1/2 rounded-xl border-2 border-ink-900 bg-white px-4 py-3 text-sm font-semibold text-ink-900 shadow-[4px_4px_0_0_var(--color-ink-950)]">
            {toast}
          </div>
        )}

        <p className="mt-10 text-center text-xs text-ink-300">
          You can stop at any time by closing this page. Only completed sessions are saved.
        </p>
      </main>
    </div>
  )
}
