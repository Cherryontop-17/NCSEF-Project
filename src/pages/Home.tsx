import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Footer, Nav } from '../components/Layout'
import { useSession } from '../lib/SessionContext'
import { sessionsForCode } from '../lib/storage'
import { generateParticipantCode, isValidCode, normalizeCode } from '../lib/codes'

const STEPS = [
  { n: '01', title: 'Get a code', time: '10 sec', body: 'A random participant code like KQT-4821. No name, no email, no sign-up. Write it down.' },
  { n: '02', title: 'Quick check-in', time: '1 min', body: 'Four questions about sleep, energy, and whether your phone is within reach.' },
  { n: '03', title: 'Memory games', time: '15 min', body: 'Carry objects and a 4-digit number through virtual rooms. Some have doorways. Some do not.' },
  { n: '04', title: 'Your report', time: '2 min', body: 'See exactly where the doorway cost you, and whether a one-second trick got it back.' },
]

const CONDITIONS = [
  { k: 'A', name: 'No doorway', color: 'bg-paper-100', body: 'You stay in one room the whole time. This is the baseline.' },
  { k: 'B', name: 'Doorway', color: 'bg-clay-100', body: 'You walk through a door into a new room before we ask what you were carrying.' },
  { k: 'C', name: 'Doorway + rehearsal', color: 'bg-moss-100', body: 'Same door, but you repeat your goal to yourself for one second first.' },
]

const TICKER = ['Doorway effect', 'Working memory', 'Go / No-Go', 'Digit span', 'Grades 7 to 12', 'Under 20 minutes', 'Fully anonymous', 'NCSEF 2027']

export function Home() {
  const nav = useNavigate()
  const { code, setCode } = useSession()
  const [entry, setEntry] = useState('')
  const [err, setErr] = useState('')
  const [fresh, setFresh] = useState<string | null>(null)
  const sessions = code ? sessionsForCode(code).length : 0

  const start = () => {
    if (!code) {
      const c = generateParticipantCode()
      setCode(c)
      setFresh(c)
      requestAnimationFrame(() => document.getElementById('code')?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
      return
    }
    nav('/consent')
  }

  const submitCode = (e: FormEvent) => {
    e.preventDefault()
    const c = normalizeCode(entry)
    if (!isValidCode(c)) {
      setErr('Codes look like ABC-1234.')
      return
    }
    setCode(c)
    nav('/dashboard')
  }

  return (
    <div className="min-h-screen">
      <Nav />

      {/* ───────────── Hero ───────────── */}
      <section className="grain dots relative overflow-hidden border-b-2 border-ink-900 bg-paper-50">
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-14 md:grid-cols-[1.1fr_0.9fr] md:pb-24 md:pt-20">
          <div className="relative">
            <p className="eyebrow">A student research study · Behavioral &amp; Social Sciences</p>
            <h1 className="display mt-5 text-[2.9rem] font-black leading-[0.98] text-ink-950 sm:text-6xl md:text-7xl">
              You walked into the room.
              <br />
              <em className="relative inline-block font-medium italic text-clay-600">
                Now, what were you looking for?
                <svg viewBox="0 0 300 14" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-3 w-full text-clay-500" aria-hidden>
                  <path d="M2 9 C 60 2, 120 12, 180 6 S 260 4, 298 8" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </em>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink-700">
              Scientists call it the <strong className="hl font-semibold text-ink-950">doorway effect</strong>. RememberMe
              tests whether it hits students in grades 7 to 12, and whether a one-second habit can cancel it. It takes
              under twenty minutes, and you get a personal report at the end.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <button className="btn-primary px-7 py-4 text-base" onClick={start}>
                {code ? 'Start a new session' : 'Start the study'}
                <Arrow />
              </button>
              <a href="#start" className="btn-secondary px-6 py-4 text-base">
                See all options
              </a>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs font-bold uppercase tracking-wider text-ink-500">
              <li>✓ Anonymous</li>
              <li>✓ Voluntary</li>
              <li>✓ Stop any time</li>
              <li>✓ Nothing to install</li>
            </ul>
          </div>
          <DoorScene />
        </div>

        {/* stats strip */}
        <div className="relative border-t-2 border-ink-900 bg-white">
          <dl className="mx-auto grid max-w-6xl grid-cols-2 divide-ink-900 px-5 md:grid-cols-4 md:divide-x-2">
            {[
              ['3', 'room conditions, counterbalanced'],
              ['8 s', 'matched retention interval'],
              ['50 / 50', 'real objects vs. look-alike lures'],
              ['20', 'minutes at most, with a visible timer'],
            ].map(([v, l]) => (
              <div key={l} className="py-6 md:px-6 md:first:pl-0">
                <dt className="display text-4xl font-bold text-ink-950">{v}</dt>
                <dd className="mt-1 text-sm text-ink-500">{l}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ───────────── Ticker ───────────── */}
      <div className="overflow-hidden border-b-2 border-ink-900 bg-ink-950 py-3 text-paper-50" aria-hidden>
        <div className="marquee flex w-max gap-10 whitespace-nowrap font-mono text-xs font-bold uppercase tracking-[0.2em]">
          {[...TICKER, ...TICKER].map((t, i) => (
            <span key={i} className="flex items-center gap-10">
              {t} <span className="text-clay-500">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* ───────────── Launchpad ───────────── */}
      <section id="start" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Start here</p>
            <h2 className="display mt-2 text-4xl font-bold text-ink-950 md:text-5xl">Where do you want to go?</h2>
          </div>
          <p className="max-w-sm text-sm text-ink-500">
            {code ? (
              <>
                Signed in as <span className="font-mono font-bold text-ink-900">{code}</span>
                {sessions > 0 ? ` with ${sessions} completed session${sessions === 1 ? '' : 's'}.` : '. No sessions yet.'}
              </>
            ) : (
              'Pick a door. Participants, returning players, and researchers all start from here.'
            )}
          </p>
        </div>

        {fresh && (
          <div id="code" className="mt-8 grid gap-6 rounded-2xl border-2 border-ink-900 bg-ink-950 p-7 text-paper-50 md:grid-cols-[auto_1fr] md:items-center md:p-9">
            <p className="display rounded-xl border-2 border-paper-50 bg-paper-50 px-6 py-4 font-mono text-4xl font-bold tracking-[0.2em] text-ink-950 md:text-5xl">
              {fresh}
            </p>
            <div>
              <p className="eyebrow text-clay-500">Your participant code</p>
              <h3 className="display mt-1 text-2xl font-bold">Write this down before you continue.</h3>
              <p className="mt-2 max-w-lg text-sm text-ink-300">
                It is the only way to see your results again, and the only thing we ever store about you.
              </p>
              <button className="btn mt-5 border-2 border-paper-50 bg-paper-50 text-ink-950 hover:bg-white" onClick={() => nav('/consent')}>
                I saved it, continue <Arrow />
              </button>
            </div>
          </div>
        )}

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {/* Primary tile */}
          <button onClick={start} className="tile bg-ink-950 text-paper-50 sm:col-span-2 lg:col-span-1 lg:row-span-2">
            <TileHead n="01" label="Participant" dark />
            <span className="display mt-10 text-left text-3xl font-bold leading-tight lg:mt-24">
              {code ? 'Start a new session' : 'Take the study'}
            </span>
            <span className="mt-3 text-left text-sm text-ink-300">
              Consent, a one-minute check-in, then the memory games. A timer is always visible.
            </span>
            <span className="mt-6 inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-clay-500">
              Begin <Arrow />
            </span>
            <DoorGlyph className="absolute bottom-5 right-5 h-16 w-16 text-paper-50/20" />
          </button>

          <Link to="/dashboard" className="tile bg-white">
            <TileHead n="02" label="Returning" />
            <span className="display mt-6 text-2xl font-bold">My dashboard</span>
            <span className="mt-2 text-sm text-ink-500">Past sessions, trends across visits, and the badges you have earned.</span>
            <Go />
          </Link>

          <form onSubmit={submitCode} className="tile bg-white">
            <TileHead n="03" label="Have a code?" />
            <label htmlFor="code-entry" className="display mt-6 text-2xl font-bold">Enter it here</label>
            <div className="mt-3 flex gap-2">
              <input
                id="code-entry"
                className="input border-2 border-ink-900 font-mono text-base uppercase tracking-widest"
                placeholder="ABC-1234"
                value={entry}
                onChange={(e) => {
                  setEntry(e.target.value)
                  setErr('')
                }}
              />
              <button className="btn-primary shrink-0 px-4" type="submit" aria-label="Open dashboard">
                <Arrow />
              </button>
            </div>
            <span className="mt-2 text-xs text-ink-500">{err || 'Results live on the device you used.'}</span>
            {err && <span className="sr-only" role="alert">{err}</span>}
          </form>

          <a href="#how" className="tile bg-white">
            <TileHead n="04" label="Read first" />
            <span className="display mt-6 text-2xl font-bold">How it works</span>
            <span className="mt-2 text-sm text-ink-500">The four steps, how long each takes, and what we ask of you.</span>
            <Go />
          </a>

          <a href="#science" className="tile bg-white">
            <TileHead n="05" label="Background" />
            <span className="display mt-6 text-2xl font-bold">The science</span>
            <span className="mt-2 text-sm text-ink-500">Event boundaries, working memory, and the hypothesis we are testing.</span>
            <Go />
          </a>

          <Link to="/researcher" className="tile bg-paper-100">
            <TileHead n="06" label="Staff only" />
            <span className="display mt-6 text-2xl font-bold">Researcher console</span>
            <span className="mt-2 text-sm text-ink-500">Password-protected export of anonymized trial data as CSV.</span>
            <Go />
          </Link>
        </div>
      </section>

      {/* ───────────── How it works ───────────── */}
      <section id="how" className="scroll-mt-20 border-y-2 border-ink-900 bg-white">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <p className="eyebrow">How it works</p>
          <h2 className="display mt-2 max-w-2xl text-4xl font-bold text-ink-950 md:text-5xl">
            Four steps. One sitting. Under twenty minutes.
          </h2>
          <ol className="mt-12 grid gap-0 md:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.n} className={`rule relative pt-6 md:pr-8 ${i > 0 ? 'mt-8 md:mt-0' : ''}`}>
                <span className="absolute -top-[9px] left-0 h-4 w-4 rounded-full border-2 border-ink-900 bg-clay-500" />
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-sm font-bold text-clay-600">{s.n}</span>
                  <span className="font-mono text-xs text-ink-500">{s.time}</span>
                </div>
                <h3 className="display mt-3 text-2xl font-bold text-ink-950">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-700">{s.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12 flex flex-wrap items-center gap-4">
            <button className="btn-primary px-6 py-3.5" onClick={start}>
              {code ? 'Start a new session' : 'Start the study'} <Arrow />
            </button>
            <p className="text-sm text-ink-500">Headphones are not needed. A laptop or desktop works best.</p>
          </div>
        </div>
      </section>

      {/* ───────────── The science ───────────── */}
      <section id="science" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <p className="eyebrow">The science</p>
            <h2 className="display mt-2 text-4xl font-bold text-ink-950 md:text-5xl">Doors are event boundaries.</h2>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-ink-700">
              <p>
                In 2011, Gabriel Radvansky and colleagues had people carry objects through virtual rooms. When they crossed
                a doorway, they got worse at remembering what they were carrying, even though no more time had passed than
                in the no-doorway trials.
              </p>
              <p>
                The leading explanation is that your brain treats a doorway as the end of one event and the start of
                another, and quietly files away the old event, including whatever you were holding in working memory.
              </p>
              <p>
                Most of this research used college students. RememberMe asks two questions about younger students:
              </p>
            </div>
            <ol className="mt-5 space-y-3">
              {[
                'Does crossing a virtual doorway reduce recall in grades 7 to 12?',
                'Does one second of goal rehearsal before the doorway reduce that cost?',
              ].map((q, i) => (
                <li key={q} className="flex gap-4 rounded-xl border-2 border-ink-900 bg-white p-4">
                  <span className="display text-2xl font-bold text-clay-600">H{i + 1}</span>
                  <span className="pt-1 text-sm font-semibold text-ink-900">{q}</span>
                </li>
              ))}
            </ol>
          </div>

          <div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.18em] text-ink-500">Three conditions, shuffled in blocks of three</p>
            <div className="mt-4 space-y-4">
              {CONDITIONS.map((c) => (
                <div key={c.k} className={`flex gap-5 rounded-2xl border-2 border-ink-900 p-6 ${c.color}`}>
                  <span className="display grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-ink-900 bg-white text-xl font-bold">
                    {c.k}
                  </span>
                  <div>
                    <h3 className="display text-xl font-bold text-ink-950">{c.name}</h3>
                    <p className="mt-1 text-sm text-ink-700">{c.body}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-5 text-sm text-ink-500">
              Every trial also loads a 4-digit number into memory and mixes real objects with look-alike lures, so a
              guess cannot pass as a memory. Two short Go/No-Go rounds and a digit span bracket the main task so we can
              separate attention and capacity from the doorway itself.
            </p>
          </div>
        </div>
      </section>

      {/* ───────────── Final CTA ───────────── */}
      <section className="mx-auto max-w-6xl px-5 pb-4">
        <div className="grain relative overflow-hidden rounded-3xl border-2 border-ink-900 bg-clay-500 px-8 py-14 text-center text-ink-950 md:py-20">
          <h2 className="display relative mx-auto max-w-3xl text-4xl font-black leading-tight md:text-6xl">
            Twenty minutes. One door. Find out what you forget.
          </h2>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <button className="btn-primary px-7 py-4 text-base" onClick={start}>
              {code ? 'Start a new session' : 'Start the study'} <Arrow />
            </button>
            <a href="#start" className="btn border-2 border-ink-900 bg-transparent px-6 py-4 text-base text-ink-950 hover:bg-ink-950 hover:text-paper-50">
              Back to the top
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

/* ───────────── bits ───────────── */

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

function Go() {
  return (
    <span className="mt-auto inline-flex items-center gap-2 pt-6 font-mono text-xs font-bold uppercase tracking-wider text-ink-900">
      Open <Arrow />
    </span>
  )
}

function TileHead({ n, label, dark = false }: { n: string; label: string; dark?: boolean }) {
  return (
    <span className={`flex items-center justify-between font-mono text-xs font-bold uppercase tracking-wider ${dark ? 'text-ink-300' : 'text-ink-500'}`}>
      <span>{n}</span>
      <span className={`rounded-full border px-2 py-0.5 ${dark ? 'border-paper-50/30' : 'border-ink-900/30'}`}>{label}</span>
    </span>
  )
}

function DoorGlyph({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16" />
      <path d="M3 21h18" />
      <path d="M9 21V9h6" />
      <circle cx="12.5" cy="14" r="0.9" fill="currentColor" />
    </svg>
  )
}

/** Spinning circular badge. */
function Stamp({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={`anim-spin-slow ${className}`} aria-hidden>
      <defs>
        <path id="stamp-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
      </defs>
      <circle cx="50" cy="50" r="48" className="fill-paper-50 stroke-ink-900" strokeWidth="2" />
      <circle cx="50" cy="50" r="27" className="fill-none stroke-ink-900" strokeWidth="2" />
      <text className="fill-ink-900 font-mono text-[9.2px] font-bold uppercase" style={{ letterSpacing: '0.18em' }}>
        <textPath href="#stamp-circle">NC Science &amp; Engineering Fair · 2027 · Behavioral ·</textPath>
      </text>
      <text x="50" y="55" textAnchor="middle" className="display fill-clay-600 text-[15px] font-black">
        RM
      </text>
    </svg>
  )
}

/** Hand-built doorway scene: two rooms, a swinging door, the things you were carrying. */
function DoorScene() {
  return (
    <div className="door-hover relative mx-auto w-full max-w-md select-none" aria-hidden>
      <Stamp className="absolute -left-14 -top-16 z-10 hidden h-28 w-28 md:block" />
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border-2 border-ink-900 bg-paper-100 shadow-[10px_10px_0_0_var(--color-ink-950)]">
        {/* room sign */}
        <div className="absolute left-[8%] top-[11%] rounded border-2 border-ink-900 bg-white px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-ink-900">
          Room 01
        </div>
        <div className="absolute right-[6%] top-[7%] font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-ink-500">
          Room 02 →
        </div>
        {/* back wall + floor */}
        <div className="absolute inset-x-0 top-0 h-[62%] bg-[repeating-linear-gradient(90deg,transparent_0_38px,rgba(15,15,31,.06)_38px_40px)]" />
        <div className="absolute inset-x-0 bottom-0 h-[38%] border-t-2 border-ink-900 bg-[repeating-linear-gradient(0deg,var(--color-paper-200)_0_14px,var(--color-paper-100)_14px_16px)]" />
        {/* next room (through the door) */}
        <div className="absolute left-[54%] top-[14%] h-[48%] w-[30%] rounded-t-[40%] border-2 border-ink-900 bg-ink-950">
          <div className="absolute inset-x-[22%] bottom-0 h-[40%] rounded-t-md bg-clay-500/80" />
          <div className="absolute left-[30%] top-[22%] h-2 w-2 rounded-full bg-paper-50" />
          <div className="absolute right-[26%] top-[34%] h-1.5 w-1.5 rounded-full bg-paper-50/70" />
        </div>
        {/* the door itself */}
        <div className="anim-door absolute left-[54%] top-[14%] h-[48%] w-[30%] rounded-t-[40%] border-2 border-ink-900 bg-clay-500">
          <div className="absolute inset-[10%] rounded-t-[40%] border-2 border-ink-900/30" />
          <div className="absolute right-[14%] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full border-2 border-ink-900 bg-paper-50" />
        </div>
        {/* the things you are carrying */}
        <div className="anim-float absolute left-[8%] top-[22%] flex gap-3 text-5xl drop-shadow-[2px_3px_0_rgba(15,15,31,.25)]">
          <span>🔑</span>
          <span>📕</span>
          <span>☂️</span>
        </div>
        {/* the question */}
        <div className="absolute bottom-5 left-5 right-5 rounded-xl border-2 border-ink-900 bg-white p-4 shadow-[4px_4px_0_0_var(--color-ink-950)]">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-clay-600">Trial 7 · Doorway</p>
          <p className="display mt-1 text-lg font-bold text-ink-950">Was the umbrella in the room?</p>
          <div className="mt-3 grid grid-cols-2 gap-2 text-sm font-semibold">
            <span className="rounded-lg border-2 border-ink-900 bg-ink-950 py-1.5 text-center text-paper-50">Yes</span>
            <span className="rounded-lg border-2 border-ink-900 py-1.5 text-center">No</span>
          </div>
        </div>
      </div>
      {/* stickers */}
      <div className="anim-wiggle absolute -right-3 -top-4 rounded-md border-2 border-ink-900 bg-moss-100 px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-moss-600 shadow-[3px_3px_0_0_var(--color-ink-950)]">
        8 s retention
      </div>
      <div className="absolute -left-5 top-[42%] -rotate-6 rounded-sm border-2 border-ink-900 bg-accent-100 px-3 py-2 font-mono text-[11px] font-bold leading-tight text-ink-900 shadow-[3px_3px_0_0_var(--color-ink-950)]">
        don't forget
        <br />
        <span className="text-base tracking-[0.2em]">4829</span>
      </div>
      <div className="absolute -bottom-4 -left-3 rotate-3 rounded-full border-2 border-ink-900 bg-clay-500 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white shadow-[3px_3px_0_0_var(--color-ink-950)]">
        🔦 lure, never shown
      </div>
      <p className="mt-6 text-center font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-ink-500">Hover the door ↑</p>
    </div>
  )
}
