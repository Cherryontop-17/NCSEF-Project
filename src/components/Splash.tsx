import { useEffect, useState } from 'react'

const LINES = ['Loading rooms', 'Calibrating timer', 'Shuffling objects', 'Ready']
const DURATION = 1900

/**
 * Opening screen shown once per page load. A door swings open while the wordmark
 * settles in, then the whole screen lifts away. Click, tap, or any key skips it.
 */
export function Splash({ onDone }: { onDone: () => void }) {
  const [line, setLine] = useState(0)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const total = reduced ? 600 : DURATION
    const step = setInterval(() => setLine((l) => Math.min(l + 1, LINES.length - 1)), total / LINES.length)
    const leave = setTimeout(() => setLeaving(true), total)
    const done = setTimeout(onDone, total + (reduced ? 0 : 650))
    const skip = () => {
      setLeaving(true)
      setTimeout(onDone, 350)
    }
    window.addEventListener('keydown', skip, { once: true })
    window.addEventListener('pointerdown', skip, { once: true })
    return () => {
      clearInterval(step)
      clearTimeout(leave)
      clearTimeout(done)
      window.removeEventListener('keydown', skip)
      window.removeEventListener('pointerdown', skip)
    }
  }, [onDone])

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="RememberMe is loading"
      className={`grain fixed inset-0 z-[100] flex flex-col items-center justify-center bg-paper-50 text-ink-950 transition-transform duration-[650ms] ease-[cubic-bezier(.76,0,.24,1)] ${
        leaving ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      {/* corner marks */}
      <span className="absolute left-6 top-6 font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-ink-500">RememberMe · v0.1</span>
      <span className="absolute right-6 top-6 font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-ink-500">NCSEF 2027</span>
      <span className="absolute bottom-6 left-6 font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-ink-500">Behavioral &amp; Social Sciences</span>
      <span className="absolute bottom-6 right-6 font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-ink-500">Click to skip</span>

      {/* the door */}
      <div className="relative h-40 w-28 sm:h-52 sm:w-36" aria-hidden>
        <div className="absolute inset-0 rounded-t-[45%] border-2 border-ink-950 bg-ink-950">
          <div className="splash-light absolute inset-x-[25%] bottom-0 h-[45%] rounded-t-md bg-clay-500" />
          <div className="absolute left-[32%] top-[24%] h-1.5 w-1.5 rounded-full bg-paper-50" />
          <div className="absolute right-[28%] top-[36%] h-1 w-1 rounded-full bg-paper-50/70" />
        </div>
        <div className="splash-door absolute inset-0 rounded-t-[45%] border-2 border-ink-950 bg-clay-500">
          <div className="absolute inset-[10%] rounded-t-[45%] border-2 border-ink-950/30" />
          <div className="absolute right-[14%] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full border-2 border-ink-950 bg-paper-50" />
        </div>
        <div className="absolute -bottom-0.5 -left-6 -right-6 h-0.5 bg-ink-950" />
      </div>

      {/* wordmark */}
      <h1 className="display mt-8 flex text-5xl font-black tracking-tight sm:text-6xl" aria-hidden>
        {'RememberMe'.split('').map((ch, i) => (
          <span key={i} className="splash-letter inline-block" style={{ animationDelay: `${120 + i * 45}ms` }}>
            {ch}
          </span>
        ))}
      </h1>

      {/* status line + bar */}
      <p className="mt-6 h-5 font-mono text-xs font-bold uppercase tracking-[0.2em] text-clay-600" key={line}>
        <span className="anim-pop inline-block">{LINES[line]}</span>
      </p>
      <div className="mt-3 h-1 w-48 overflow-hidden rounded-full bg-ink-100">
        <div className="splash-bar h-full w-full origin-left rounded-full bg-ink-950" />
      </div>
    </div>
  )
}
