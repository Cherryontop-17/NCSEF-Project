import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { DoorwayCondition, TrialRecord } from '../lib/types'
import { OBJECT_PAIRS, ROOMS, randomDigits, shuffle, type Room, type StimObject, type StimPair } from '../data/stimuli'
import { CONDITION_LABEL, CONDITIONS } from '../lib/scoring'

/* ───────────────────────── Timing (ms). Retention interval is matched: 8000 in every condition. ── */
const ENCODE_MS = 6000
const RETENTION_MS = 8000
const PRE_WALK_MS = 4000 // doorway: pause before the walk; rehearsal: typing window
const WALK_MS = 4000
const OBJECTS_PER_TRIAL = 3
const BLOCKS = 4 // 4 blocks × 3 conditions = 12 trials
const NUMBER_LEN = 4
const PRACTICE = true

type Phase =
  | 'intro'
  | 'encode'
  | 'retain_same'
  | 'retain_pause'
  | 'rehearse'
  | 'walk'
  | 'probe'
  | 'number'
  | 'between'

interface Trial {
  index: number
  condition: DoorwayCondition
  objects: StimObject[]
  pairs: StimPair[]
  probe: StimObject
  probeIsTarget: boolean
  number: string
  room: Room
  nextRoom: Room
  practice: boolean
}

/** Build the counterbalanced trial list. */
function buildTrials(): Trial[] {
  const pairs = shuffle(OBJECT_PAIRS)
  const rooms = shuffle(ROOMS)
  // Probe type per condition: equal targets and lures, shuffled within condition.
  const probeTypes: Record<DoorwayCondition, boolean[]> = {
    same_room: shuffle([...Array(BLOCKS)].map((_, i) => i % 2 === 0)),
    doorway: shuffle([...Array(BLOCKS)].map((_, i) => i % 2 === 0)),
    doorway_rehearsal: shuffle([...Array(BLOCKS)].map((_, i) => i % 2 === 0)),
  }
  const used: Record<DoorwayCondition, number> = { same_room: 0, doorway: 0, doorway_rehearsal: 0 }

  const trials: Trial[] = []
  let pairIdx = 0
  let roomIdx = 0
  const make = (condition: DoorwayCondition, practice: boolean): Trial => {
    const tp: StimPair[] = []
    for (let i = 0; i < OBJECTS_PER_TRIAL; i++) tp.push(pairs[pairIdx++ % pairs.length])
    // Randomly choose which member of each pair is shown.
    const flips = tp.map(() => Math.random() < 0.5)
    const objects = tp.map((p, i) => p[flips[i] ? 1 : 0])
    const isTarget = practice ? true : probeTypes[condition][used[condition]++]
    const k = Math.floor(Math.random() * OBJECTS_PER_TRIAL)
    const probe = isTarget ? objects[k] : tp[k][flips[k] ? 0 : 1]
    const room = rooms[roomIdx % rooms.length]
    const nextRoom = rooms[(roomIdx + 1) % rooms.length]
    roomIdx++
    return {
      index: trials.length,
      condition,
      objects,
      pairs: tp,
      probe,
      probeIsTarget: isTarget,
      number: randomDigits(NUMBER_LEN),
      room,
      nextRoom,
      practice,
    }
  }
  if (PRACTICE) trials.push(make('same_room', true))
  for (let b = 0; b < BLOCKS; b++) {
    for (const c of shuffle(CONDITIONS)) trials.push(make(c, false))
  }
  return trials
}

/* ───────────────────────── Room scene ── */
function Scene({
  room,
  objects,
  showObjects,
  walking,
  entering,
  caption,
}: {
  room: Room
  objects: StimObject[]
  showObjects: boolean
  walking?: boolean
  entering?: boolean
  caption?: string
}) {
  return (
    <div className="relative mx-auto aspect-[4/3] w-full max-w-xl overflow-hidden rounded-2xl border border-ink-100 shadow-inner">
      <div
        className={`absolute inset-0 ${walking ? 'anim-walk' : ''} ${entering ? 'anim-enter' : ''}`}
        style={{ transformOrigin: '74% 64%' }}
      >
        {/* wall */}
        <div className="absolute inset-x-0 top-0 h-[68%]" style={{ background: room.wall }} />
        {/* floor */}
        <div className="absolute inset-x-0 bottom-0 h-[32%]" style={{ background: room.floor }} />
        {/* baseboard */}
        <div className="absolute inset-x-0 top-[68%] h-2 bg-black/15" />
        {/* window */}
        <div className="absolute left-[8%] top-[12%] h-[26%] w-[20%] rounded-md border-4 border-white/80 bg-sky-200/80">
          <div className="absolute inset-x-1/2 inset-y-0 w-1 -translate-x-1/2 bg-white/80" />
          <div className="absolute inset-x-0 inset-y-1/2 h-1 -translate-y-1/2 bg-white/80" />
        </div>
        {/* door */}
        <div
          className="absolute left-[62%] top-[20%] h-[48%] w-[24%] rounded-t-lg border-4 shadow-lg"
          style={{ background: room.accent, borderColor: 'rgba(0,0,0,.25)' }}
        >
          <div className="absolute right-[12%] top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-yellow-200 shadow" />
        </div>
        {/* shelf */}
        <div className="absolute left-[10%] top-[52%] h-2 w-[42%] rounded bg-black/25" />
        {/* objects on shelf */}
        <div className="absolute left-[10%] top-[36%] flex w-[42%] items-end justify-around">
          {objects.map((o, i) => (
            <span
              key={i}
              className={`text-5xl transition-all duration-500 md:text-6xl ${
                showObjects ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
              }`}
              style={{ textShadow: '0 4px 10px rgba(0,0,0,.2)' }}
              aria-label={o.name}
            >
              {o.emoji}
            </span>
          ))}
        </div>
        {/* room label */}
        <span className="absolute left-3 top-3 rounded-full bg-black/25 px-3 py-1 text-xs font-bold text-white">
          {room.name}
        </span>
      </div>
      {caption && (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/50 to-transparent p-4 text-center text-sm font-semibold text-white">
          {caption}
        </div>
      )}
    </div>
  )
}

/* ───────────────────────── Task ── */
export function DoorwayTask({ onDone }: { onDone: (trials: TrialRecord[]) => void }) {
  const trials = useMemo(buildTrials, [])
  const [i, setI] = useState(0)
  const [phase, setPhase] = useState<Phase>('intro')
  const [rehearsal, setRehearsal] = useState('')
  const [numAnswer, setNumAnswer] = useState('')
  const [countdown, setCountdown] = useState(0)
  const records = useRef<TrialRecord[]>([])
  const timers = useRef<number[]>([])
  const phaseStart = useRef(0)
  const retentionStart = useRef(0)
  const rehearsalLogged = useRef(false)
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone
  const numInput = useRef<HTMLInputElement>(null)
  const rehInput = useRef<HTMLInputElement>(null)

  const t = trials[i]
  const total = trials.filter((x) => !x.practice).length
  const shownIndex = t?.practice ? 0 : i - (PRACTICE ? 1 : 0) + 1

  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms)
    timers.current.push(id)
  }, [])
  useEffect(() => () => timers.current.forEach((x) => clearTimeout(x)), [])

  const log = useCallback(
    (rec: Omit<TrialRecord, 'task' | 'trialIndex' | 'condition' | 'timestamp'>) => {
      if (t.practice) return
      records.current.push({
        task: 'doorway',
        trialIndex: t.index - (PRACTICE ? 1 : 0),
        condition: t.condition,
        timestamp: new Date().toISOString(),
        ...rec,
      })
    },
    [t],
  )

  const go = useCallback(
    (p: Phase) => {
      phaseStart.current = performance.now()
      setPhase(p)
    },
    [],
  )

  /* Encoding → retention chain */
  const startTrial = useCallback(() => {
    setRehearsal('')
    setNumAnswer('')
    rehearsalLogged.current = false
    go('encode')
    later(() => {
      retentionStart.current = performance.now()
      if (t.condition === 'same_room') {
        go('retain_same')
        later(() => go('probe'), RETENTION_MS)
      } else if (t.condition === 'doorway') {
        go('retain_pause')
        later(() => {
          go('walk')
          later(() => go('probe'), WALK_MS)
        }, PRE_WALK_MS)
      } else {
        go('rehearse')
        later(() => {
          go('walk')
          later(() => go('probe'), WALK_MS)
        }, PRE_WALK_MS)
      }
    }, ENCODE_MS)
  }, [go, later, t])

  /* Countdown display for encode phase */
  useEffect(() => {
    if (phase !== 'encode') return
    setCountdown(ENCODE_MS / 1000)
    const id = window.setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000)
    return () => clearInterval(id)
  }, [phase])

  useEffect(() => {
    if (phase === 'rehearse') rehInput.current?.focus()
    if (phase === 'number') numInput.current?.focus()
  }, [phase])

  /* Log rehearsal text when leaving the rehearse window. */
  useEffect(() => {
    if (phase === 'walk' && t.condition === 'doorway_rehearsal' && !rehearsalLogged.current) {
      rehearsalLogged.current = true
      const typed = rehearsal.trim().toLowerCase()
      const matches = t.objects.some((o) => o.name.toLowerCase() === typed || (typed.length > 2 && o.name.toLowerCase().includes(typed)))
      log({
        stimulus: t.objects.map((o) => o.name).join('|'),
        itemType: 'rehearsal',
        response: typed,
        correct: matches,
        rtMs: null,
        extra: { typedSomething: typed.length > 0 },
      })
    }
  }, [phase, rehearsal, t, log])

  const answerProbe = (yes: boolean) => {
    const rt = Math.round(performance.now() - phaseStart.current)
    const retentionActual = Math.round(phaseStart.current - retentionStart.current)
    log({
      stimulus: t.probe.name,
      itemType: t.probeIsTarget ? 'target' : 'lure',
      response: yes ? 'yes' : 'no',
      correct: yes === t.probeIsTarget,
      rtMs: rt,
      extra: {
        objectsShown: t.objects.map((o) => o.name).join('|'),
        room: t.room.name,
        nextRoom: t.condition === 'same_room' ? null : t.nextRoom.name,
        retentionMs: retentionActual,
        block: Math.floor((t.index - (PRACTICE ? 1 : 0)) / 3),
      },
    })
    go('number')
  }

  const answerNumber = () => {
    const rt = Math.round(performance.now() - phaseStart.current)
    log({
      stimulus: t.number,
      itemType: 'number',
      response: numAnswer,
      correct: numAnswer === t.number,
      rtMs: rt,
    })
    go('between')
    later(() => {
      if (i + 1 >= trials.length) {
        onDoneRef.current(records.current)
      } else {
        setI(i + 1)
      }
    }, 900)
  }

  // When the trial index changes, start the next trial automatically.
  const prevI = useRef(0)
  useEffect(() => {
    if (i !== prevI.current) {
      prevI.current = i
      startTrial()
    }
  }, [i, startTrial])

  /* ───────── Render ── */
  if (phase === 'intro') {
    return (
      <div className="card mx-auto max-w-2xl anim-pop">
        <p className="eyebrow">Main task · The doorway</p>
        <h2 className="mt-2 text-2xl font-bold">Carry things through rooms</h2>
        <div className="mt-4 space-y-3 text-ink-700">
          <p>
            You will see <strong>3 objects</strong> on a shelf and a <strong>4-digit number</strong>. Remember both. Then
            one of three things happens:
          </p>
          <ul className="grid gap-2 sm:grid-cols-3">
            {CONDITIONS.map((c) => (
              <li key={c} className="rounded-xl bg-ink-50 p-3 text-sm">
                <span className="font-bold text-ink-900">{CONDITION_LABEL[c]}</span>
                <p className="mt-1 text-ink-500">
                  {c === 'same_room' && 'You wait a few seconds in the same room.'}
                  {c === 'doorway' && 'You walk through the door into a new room.'}
                  {c === 'doorway_rehearsal' && 'You type the name of one object, then walk through the door.'}
                </p>
              </li>
            ))}
          </ul>
          <p>
            Afterwards we show you one object and ask <em>“Was this in the room?”</em> Careful: some look-alikes were
            never there. Then type the number.
          </p>
          <p className="text-sm text-ink-500">Answer as quickly and accurately as you can. The first trial is a practice round.</p>
        </div>
        <button className="btn-primary mt-6" onClick={startTrial}>
          Start
        </button>
      </div>
    )
  }

  const header = (
    <div className="mb-3 flex items-center justify-between text-xs font-semibold text-ink-500">
      <span className="eyebrow">{t.practice ? 'Practice' : `Trial ${shownIndex} of ${total}`}</span>
      {!t.practice && <span>{CONDITION_LABEL[t.condition]}</span>}
    </div>
  )

  if (phase === 'encode') {
    return (
      <div className="mx-auto max-w-xl">
        {header}
        <Scene room={t.room} objects={t.objects} showObjects caption="Remember these objects" />
        <div className="card mt-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-ink-500">Hold this number</p>
            <p className="font-mono text-4xl font-bold tracking-[0.3em] text-ink-900">{t.number}</p>
          </div>
          <span className="grid h-12 w-12 place-items-center rounded-full bg-brand-50 font-mono text-lg font-bold text-brand-700">
            {countdown}
          </span>
        </div>
      </div>
    )
  }

  if (phase === 'retain_same' || phase === 'retain_pause') {
    return (
      <div className="mx-auto max-w-xl">
        {header}
        <Scene room={t.room} objects={t.objects} showObjects={false} caption="Hold them in mind…" />
        <div className="card mt-4 text-center text-ink-500">Waiting…</div>
      </div>
    )
  }

  if (phase === 'rehearse') {
    return (
      <div className="mx-auto max-w-xl">
        {header}
        <Scene room={t.room} objects={t.objects} showObjects={false} caption="Say your goal" />
        <div className="card mt-4">
          <label className="label">Type the name of one object you are carrying</label>
          <input
            ref={rehInput}
            className="input"
            value={rehearsal}
            onChange={(e) => setRehearsal(e.target.value)}
            placeholder="e.g. key"
            autoComplete="off"
          />
          <p className="mt-2 text-xs text-ink-500">The door opens automatically in a moment.</p>
        </div>
      </div>
    )
  }

  if (phase === 'walk') {
    return (
      <div className="mx-auto max-w-xl">
        {header}
        <div className="relative">
          <Scene room={t.room} objects={[]} showObjects={false} walking />
          <div className="absolute inset-0" style={{ animation: 'room-enter 900ms ease-out 2800ms both' }}>
            <Scene room={t.nextRoom} objects={[]} showObjects={false} caption={`You enter the ${t.nextRoom.name}`} />
          </div>
        </div>
        <div className="card mt-4 text-center text-ink-500">Walking through the door…</div>
      </div>
    )
  }

  if (phase === 'probe') {
    const roomNow = t.condition === 'same_room' ? t.room : t.nextRoom
    return (
      <div className="mx-auto max-w-xl">
        {header}
        <Scene room={roomNow} objects={[]} showObjects={false} />
        <div className="card mt-4 text-center anim-pop">
          <p className="text-sm font-semibold text-ink-500">Was this object in the room?</p>
          <div className="my-3 text-6xl" aria-label={t.probe.name}>
            {t.probe.emoji}
          </div>
          <p className="text-lg font-bold capitalize">{t.probe.name}</p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <button className="btn-primary py-4 text-lg" onClick={() => answerProbe(true)}>
              Yes
            </button>
            <button className="btn-secondary py-4 text-lg" onClick={() => answerProbe(false)}>
              No
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (phase === 'number') {
    return (
      <div className="mx-auto max-w-xl">
        {header}
        <div className="card text-center anim-pop">
          <p className="text-sm font-semibold text-ink-500">What was the 4-digit number?</p>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (numAnswer.length === NUMBER_LEN) answerNumber()
            }}
          >
            <input
              ref={numInput}
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="off"
              className="input mt-4 text-center font-mono text-3xl tracking-[0.4em]"
              value={numAnswer}
              onChange={(e) => setNumAnswer(e.target.value.replace(/\D/g, '').slice(0, NUMBER_LEN))}
            />
            <button className="btn-primary mt-4" type="submit" disabled={numAnswer.length !== NUMBER_LEN}>
              Submit
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-xl">
      {header}
      <div className="card text-center text-ink-500">{t.practice ? 'Practice complete. Here we go.' : 'Next room…'}</div>
    </div>
  )
}
