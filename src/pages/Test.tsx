import { useCallback, useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Logo } from '../components/Layout'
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
    <div className="min-h-screen bg-ink-50">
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
          <div
            className={`rounded-xl px-3 py-1.5 font-mono text-lg font-bold tabular-nums ${
              low ? 'bg-bad-100 text-bad-600' : 'bg-ink-100 text-ink-900'
            }`}
            aria-label="Time remaining"
          >
            {fmt(remaining)}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10">
        {task === 'attention_start' && <GoNoGo key="a0" task="attention_start" onDone={onTaskDone} />}
        {task === 'digit_span' && <DigitSpan key="ds" onDone={onTaskDone} />}
        {task === 'doorway' && <DoorwayTask key="dw" onDone={onTaskDone} />}
        {task === 'attention_end' && <GoNoGo key="a1" task="attention_end" onDone={onTaskDone} />}

        <p className="mt-10 text-center text-xs text-ink-300">
          You can stop at any time by closing this page. Only completed sessions are saved.
        </p>
      </main>
    </div>
  )
}
