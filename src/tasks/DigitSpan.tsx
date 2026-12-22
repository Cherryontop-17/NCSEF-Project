import { useEffect, useRef, useState } from 'react'
import type { TrialRecord } from '../lib/types'
import { randomDigits } from '../data/stimuli'

const START_LEN = 3
const MAX_LEN = 9
const DIGIT_MS = 800
const GAP_MS = 250
const MAX_FAILS_IN_ROW = 2
const MAX_TRIALS = 10

type Phase = 'intro' | 'show' | 'recall' | 'feedback'

export function DigitSpan({ onDone }: { onDone: (trials: TrialRecord[]) => void }) {
  const [phase, setPhase] = useState<Phase>('intro')
  const [len, setLen] = useState(START_LEN)
  const [seq, setSeq] = useState('')
  const [shownIdx, setShownIdx] = useState(-1)
  const [answer, setAnswer] = useState('')
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null)
  const trials = useRef<TrialRecord[]>([])
  const fails = useRef(0)
  const recallStart = useRef(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const begin = (n: number) => {
    setSeq(randomDigits(n))
    setShownIdx(-1)
    setAnswer('')
    setPhase('show')
  }

  // Present digits one at a time.
  useEffect(() => {
    if (phase !== 'show') return
    let i = 0
    setShownIdx(0)
    const id = setInterval(() => {
      i++
      if (i >= seq.length) {
        clearInterval(id)
        setShownIdx(-1)
        setTimeout(() => {
          recallStart.current = performance.now()
          setPhase('recall')
        }, GAP_MS)
      } else {
        setShownIdx(-1)
        setTimeout(() => setShownIdx(i), GAP_MS)
      }
    }, DIGIT_MS + GAP_MS)
    return () => clearInterval(id)
  }, [phase, seq])

  useEffect(() => {
    if (phase === 'recall') inputRef.current?.focus()
  }, [phase])

  const submit = () => {
    const rt = Math.round(performance.now() - recallStart.current)
    const correct = answer.trim() === seq
    trials.current.push({
      task: 'digit_span',
      trialIndex: trials.current.length,
      condition: null,
      stimulus: seq,
      itemType: 'digits',
      response: answer.trim(),
      correct,
      rtMs: rt,
      timestamp: new Date().toISOString(),
      extra: { length: seq.length },
    })
    setLastCorrect(correct)
    fails.current = correct ? 0 : fails.current + 1
    setPhase('feedback')
    setTimeout(() => {
      const done =
        fails.current >= MAX_FAILS_IN_ROW || trials.current.length >= MAX_TRIALS || (correct && len >= MAX_LEN)
      if (done) {
        onDone(trials.current)
        return
      }
      const nextLen = correct ? Math.min(len + 1, MAX_LEN) : len
      setLen(nextLen)
      begin(nextLen)
    }, 900)
  }

  if (phase === 'intro') {
    return (
      <div className="card mx-auto max-w-xl text-center anim-pop">
        <p className="eyebrow">Warm-up · Memory baseline</p>
        <h2 className="mt-2 text-2xl font-bold">Number sequences</h2>
        <p className="mt-3 text-ink-700">
          Digits will appear one at a time. When they stop, type them back in the same order. The sequences get longer
          as you go. Do your best, nobody gets them all.
        </p>
        <button className="btn-primary mt-6" onClick={() => begin(START_LEN)}>
          Begin
        </button>
      </div>
    )
  }

  return (
    <div className="card mx-auto max-w-xl text-center">
      <p className="eyebrow">Warm-up · Sequence of {len}</p>
      <div className="mx-auto mt-6 grid h-40 place-items-center">
        {phase === 'show' && (
          <span className="font-mono text-7xl font-bold tabular-nums text-ink-900">
            {shownIdx >= 0 ? seq[shownIdx] : ''}
          </span>
        )}
        {phase === 'recall' && (
          <form
            className="w-full"
            onSubmit={(e) => {
              e.preventDefault()
              if (answer.trim().length) submit()
            }}
          >
            <input
              ref={inputRef}
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="off"
              className="input text-center font-mono text-3xl tracking-[0.4em]"
              value={answer}
              onChange={(e) => setAnswer(e.target.value.replace(/\D/g, '').slice(0, MAX_LEN))}
              placeholder="Type the digits"
            />
            <button className="btn-primary mt-4" type="submit" disabled={!answer.length}>
              Submit
            </button>
          </form>
        )}
        {phase === 'feedback' && (
          <span className={`text-2xl font-bold ${lastCorrect ? 'text-good-600' : 'text-bad-600'}`}>
            {lastCorrect ? 'Correct' : `It was ${seq}`}
          </span>
        )}
      </div>
    </div>
  )
}
