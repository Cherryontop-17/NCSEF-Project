import { useCallback, useEffect, useRef, useState } from 'react'
import type { TrialRecord } from '../lib/types'

/**
 * Go/No-Go sustained attention block.
 * Press (tap or spacebar) for every GREEN circle, do nothing for the RED square.
 * ~75% go trials. Fixed stimulus timing so start and end blocks are directly comparable.
 */
const N_TRIALS = 90
const STIM_MS = 650
const ISI_MIN = 350
const ISI_MAX = 650
const GO_PROB = 0.75

type Phase = 'intro' | 'run' | 'done'

interface Stim {
  go: boolean
}

function makeSequence(): Stim[] {
  // Fixed proportion, shuffled, no more than 3 no-go in a row.
  const nGo = Math.round(N_TRIALS * GO_PROB)
  const arr: Stim[] = [...Array(nGo).fill({ go: true }), ...Array(N_TRIALS - nGo).fill({ go: false })]
  for (;;) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
    }
    let run = 0
    let ok = true
    for (const s of arr) {
      run = s.go ? 0 : run + 1
      if (run > 3) {
        ok = false
        break
      }
    }
    if (ok) return arr
  }
}

export function GoNoGo({
  task,
  onDone,
}: {
  task: 'attention_start' | 'attention_end'
  onDone: (trials: TrialRecord[]) => void
}) {
  const [phase, setPhase] = useState<Phase>('intro')
  const [visible, setVisible] = useState<Stim | null>(null)
  const [count, setCount] = useState(0)
  const [flash, setFlash] = useState(false)
  const seq = useRef<Stim[]>([])
  const idx = useRef(0)
  const onset = useRef(0)
  const responded = useRef(false)
  const trials = useRef<TrialRecord[]>([])
  const timers = useRef<number[]>([])
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone

  const clearTimers = () => {
    timers.current.forEach((t) => clearTimeout(t))
    timers.current = []
  }

  const record = useCallback(
    (s: Stim, pressed: boolean, rt: number | null) => {
      trials.current.push({
        task,
        trialIndex: trials.current.length,
        condition: null,
        stimulus: s.go ? 'green_circle' : 'red_square',
        itemType: s.go ? 'go' : 'nogo',
        response: pressed ? 'press' : 'none',
        correct: s.go === pressed,
        rtMs: rt,
        timestamp: new Date().toISOString(),
      })
    },
    [task],
  )

  const next = useCallback(() => {
    if (idx.current >= seq.current.length) {
      setVisible(null)
      setPhase('done')
      const t = window.setTimeout(() => onDoneRef.current(trials.current), 400)
      timers.current.push(t)
      return
    }
    const s = seq.current[idx.current]
    responded.current = false
    setVisible(s)
    setCount(idx.current + 1)
    onset.current = performance.now()
    const t1 = window.setTimeout(() => {
      setVisible(null)
      // Allow a short grace window after offset for late presses.
      const t2 = window.setTimeout(() => {
        if (!responded.current) record(s, false, null)
        idx.current++
        next()
      }, ISI_MIN + Math.random() * (ISI_MAX - ISI_MIN))
      timers.current.push(t2)
    }, STIM_MS)
    timers.current.push(t1)
  }, [record])

  const press = useCallback(() => {
    if (phase !== 'run' || responded.current) return
    const s = seq.current[idx.current]
    if (!s) return
    responded.current = true
    const rt = Math.round(performance.now() - onset.current)
    record(s, true, rt)
    setFlash(true)
    setTimeout(() => setFlash(false), 120)
  }, [phase, record])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault()
        press()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [press])

  useEffect(() => () => clearTimers(), [])

  const start = () => {
    seq.current = makeSequence()
    idx.current = 0
    trials.current = []
    setPhase('run')
    const t = window.setTimeout(next, 800)
    timers.current.push(t)
  }

  if (phase === 'intro') {
    return (
      <div className="card mx-auto max-w-xl text-center anim-pop">
        <p className="eyebrow">Attention block · {task === 'attention_start' ? 'Start' : 'End'} · about 2 minutes</p>
        <h2 className="mt-2 text-2xl font-bold">Green means go</h2>
        <div className="mt-5 flex items-center justify-center gap-8">
          <div className="flex flex-col items-center gap-2">
            <span className="h-16 w-16 rounded-full bg-good-600 shadow-lg shadow-good-600/30" />
            <span className="text-sm font-semibold text-good-600">Tap / Space</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <span className="h-16 w-16 rounded-md bg-bad-600 shadow-lg shadow-bad-600/30" />
            <span className="text-sm font-semibold text-bad-600">Do nothing</span>
          </div>
        </div>
        <p className="mt-5 text-ink-700">
          Shapes flash quickly. Tap the screen or press the spacebar as fast as you can for every green circle. Hold
          still for the red square. Stay focused for the whole block.
        </p>
        <button className="btn-primary mt-6" onClick={start}>
          Begin
        </button>
      </div>
    )
  }

  return (
    <div
      className={`card mx-auto flex h-[26rem] max-w-xl cursor-pointer select-none flex-col items-center justify-center transition ${
        flash ? 'bg-brand-50' : ''
      }`}
      onPointerDown={press}
      role="button"
      aria-label="Tap for green circle"
    >
      <p className="eyebrow">
        {count} / {N_TRIALS}
      </p>
      <div className="grid h-40 w-40 place-items-center">
        {visible &&
          (visible.go ? (
            <span className="h-28 w-28 rounded-full bg-good-600 shadow-xl shadow-good-600/30" />
          ) : (
            <span className="h-28 w-28 rounded-lg bg-bad-600 shadow-xl shadow-bad-600/30" />
          ))}
      </div>
      <p className="text-sm text-ink-500">Tap anywhere or press Space for green</p>
    </div>
  )
}
