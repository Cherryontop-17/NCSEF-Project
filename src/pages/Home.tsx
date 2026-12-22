import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Footer, Nav } from '../components/Layout'
import { useSession } from '../lib/SessionContext'
import { generateParticipantCode, isValidCode, normalizeCode } from '../lib/codes'

const STEPS = [
  { n: '01', title: 'Get your code', body: 'We give you a random participant code. No name, no email. Write it down to see your results later.' },
  { n: '02', title: 'Quick check-in', body: 'Four questions about sleep, energy, and whether your phone is nearby. About one minute.' },
  { n: '03', title: 'Play the memory games', body: 'Remember objects and numbers while walking through virtual rooms. Under 20 minutes, with a visible timer.' },
  { n: '04', title: 'Read your report', body: 'See how doorways affected your memory, where your focus dipped, and a few personal study tips.' },
]

export function Home() {
  const nav = useNavigate()
  const { code, setCode } = useSession()
  const [entry, setEntry] = useState('')
  const [err, setErr] = useState('')
  const [fresh, setFresh] = useState<string | null>(null)

  const start = () => {
    if (!code) {
      const c = generateParticipantCode()
      setCode(c)
      setFresh(c)
      document.getElementById('code')?.scrollIntoView({ behavior: 'smooth' })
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

      {/* Hero */}
      <section className="relative overflow-hidden bg-ink-950 text-white">
        <div className="pointer-events-none absolute -left-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-brand-600/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 right-0 h-[28rem] w-[28rem] rounded-full bg-accent-500/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-24 md:grid-cols-2 md:py-32">
          <div>
            <p className="eyebrow text-brand-100">NC Science &amp; Engineering Fair · Behavioral Science</p>
            <h1 className="mt-4 text-5xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">
              Why do we forget
              <br />
              <span className="bg-gradient-to-r from-brand-100 to-accent-100 bg-clip-text text-transparent">
                when we walk through a door?
              </span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-ink-300">
              RememberMe is a 20-minute memory study for students in grades 7 to 12. Carry objects through virtual
              rooms, then find out whether a doorway, and a one-second trick, change what you remember.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button className="btn-primary px-7 py-4 text-lg" onClick={start}>
                Start the study
              </button>
              <a href="#how" className="btn-ghost text-white hover:bg-white/10">
                How it works
              </a>
            </div>
            <p className="mt-6 text-sm text-ink-300">Anonymous · Voluntary · Stop any time</p>
          </div>
          <HeroIllustration />
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl px-5 py-24">
        <p className="eyebrow">How it works</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">Four steps, under twenty minutes</h2>
        <div className="mt-10 grid gap-6 md:grid-cols-4">
          {STEPS.map((s) => (
            <div key={s.n} className="card relative overflow-hidden">
              <span className="absolute -right-2 -top-4 text-7xl font-black text-ink-100">{s.n}</span>
              <h3 className="relative mt-6 text-lg font-bold">{s.title}</h3>
              <p className="relative mt-2 text-sm text-ink-500">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Code entry */}
      <section id="code" className="mx-auto max-w-6xl px-5 pb-8">
        <div className="grid gap-6 rounded-3xl bg-brand-600 p-8 text-white md:grid-cols-2 md:p-12">
          <div>
            <p className="eyebrow text-brand-100">Participant code</p>
            {fresh ? (
              <>
                <h2 className="mt-2 text-3xl font-bold">Your code is</h2>
                <p className="mt-4 inline-block rounded-2xl bg-white px-6 py-4 font-mono text-4xl font-bold tracking-widest text-brand-700">
                  {fresh}
                </p>
                <p className="mt-4 max-w-md text-brand-100">
                  Write it down or screenshot it. It is the only way to see your results again. We never store anything
                  that identifies you.
                </p>
                <button className="btn mt-6 bg-white text-brand-700 hover:bg-brand-50" onClick={() => nav('/consent')}>
                  I saved it, continue
                </button>
              </>
            ) : (
              <>
                <h2 className="mt-2 text-3xl font-bold">{code ? 'Welcome back' : 'New here?'}</h2>
                <p className="mt-3 max-w-md text-brand-100">
                  {code
                    ? `You are signed in as ${code}. Start a new session or open your dashboard.`
                    : 'Press Start and we create a random code for you. Nothing to sign up for.'}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button className="btn bg-white text-brand-700 hover:bg-brand-50" onClick={start}>
                    {code ? 'Start a new session' : 'Start'}
                  </button>
                  {code && (
                    <button className="btn border border-white/40 text-white hover:bg-white/10" onClick={() => nav('/dashboard')}>
                      My dashboard
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
          <form onSubmit={submitCode} className="rounded-2xl bg-white/10 p-6 backdrop-blur">
            <label className="label text-white">Already have a code?</label>
            <input
              className="input font-mono text-lg uppercase tracking-widest"
              placeholder="ABC-1234"
              value={entry}
              onChange={(e) => {
                setEntry(e.target.value)
                setErr('')
              }}
            />
            {err && <p className="mt-2 text-sm text-accent-100">{err}</p>}
            <button className="btn mt-4 w-full bg-ink-950 text-white hover:bg-ink-900" type="submit">
              Open my dashboard
            </button>
            <p className="mt-3 text-xs text-brand-100">
              Results are stored on this device. If you took the study on another device, use that one.
            </p>
          </form>
        </div>
      </section>

      <Footer />
    </div>
  )
}

function HeroIllustration() {
  return (
    <div className="relative mx-auto aspect-[4/3] w-full max-w-md">
      <div className="absolute inset-0 rounded-3xl border border-white/10 bg-gradient-to-b from-indigo-300/90 to-indigo-400/90 shadow-2xl" />
      <div className="absolute inset-x-0 bottom-0 h-[30%] rounded-b-3xl bg-indigo-900/80" />
      <div className="absolute left-[60%] top-[18%] h-[52%] w-[26%] rounded-t-xl border-4 border-indigo-950/40 bg-ink-950 shadow-xl">
        <div className="absolute inset-1 rounded-t-lg bg-gradient-to-b from-amber-200/30 to-transparent" />
        <div className="absolute right-[12%] top-1/2 h-3 w-3 -translate-y-1/2 rounded-full bg-amber-300" />
      </div>
      <div className="absolute left-[10%] top-[48%] h-2 w-[40%] rounded bg-indigo-950/40" />
      <div className="absolute left-[10%] top-[30%] flex w-[40%] justify-around text-5xl drop-shadow-lg">
        <span>🔑</span>
        <span>📕</span>
        <span>☂️</span>
      </div>
      <div className="absolute left-[8%] top-[8%] rounded-xl bg-white/90 px-4 py-2 font-mono text-2xl font-bold tracking-widest text-indigo-900 shadow-lg">
        4 8 2 9
      </div>
      <div className="absolute -bottom-5 right-6 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-ink-900 shadow-xl">
        Was the <span className="text-brand-600">umbrella</span> in the room?
      </div>
    </div>
  )
}
