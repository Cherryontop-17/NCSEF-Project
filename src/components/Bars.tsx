/** Minimal accessible horizontal bar chart. Values are 0..1 proportions unless `max` is given. */
export function Bars({
  rows,
  max = 1,
  format,
  tone = 'brand',
}: {
  rows: { label: string; value: number | null; hint?: string }[]
  max?: number
  format: (v: number) => string
  tone?: 'brand' | 'accent' | 'good' | 'bad'
}) {
  const fill =
    tone === 'brand' ? 'bg-brand-600' : tone === 'accent' ? 'bg-accent-500' : tone === 'good' ? 'bg-good-600' : 'bg-bad-600'
  return (
    <ul className="space-y-3" role="list">
      {rows.map((r) => {
        const v = r.value
        const w = v === null ? 0 : Math.min(100, Math.max(0, (v / max) * 100))
        return (
          <li key={r.label}>
            <div className="mb-1 flex items-baseline justify-between text-sm">
              <span className="font-semibold text-ink-900">
                {r.label}
                {r.hint && <span className="ml-2 text-xs font-normal text-ink-500">{r.hint}</span>}
              </span>
              <span className="font-mono tabular-nums text-ink-700">{v === null ? '—' : format(v)}</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-ink-100" aria-hidden>
              <div className={`h-full rounded-full ${fill} transition-all duration-700`} style={{ width: `${w}%` }} />
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="card">
      <p className="text-xs font-bold uppercase tracking-wider text-ink-500">{label}</p>
      <p className="mt-1 text-3xl font-bold tabular-nums text-ink-900">{value}</p>
      {sub && <p className="mt-1 text-sm text-ink-500">{sub}</p>}
    </div>
  )
}
