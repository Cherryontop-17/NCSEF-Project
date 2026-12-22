export function Likert({
  value,
  onChange,
  low,
  high,
}: {
  value: number | null
  onChange: (v: number) => void
  low: string
  high: string
}) {
  return (
    <div>
      <div className="grid grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={`rounded-xl border py-3 text-lg font-bold transition ${
              value === n
                ? 'border-brand-600 bg-brand-600 text-white shadow-md shadow-brand-600/30'
                : 'border-ink-300 bg-white text-ink-700 hover:border-brand-500'
            }`}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-xs text-ink-500">
        <span>{low}</span>
        <span>{high}</span>
      </div>
    </div>
  )
}

export function YesNo({ value, onChange }: { value: boolean | null; onChange: (v: boolean) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {[true, false].map((v) => (
        <button
          key={String(v)}
          type="button"
          onClick={() => onChange(v)}
          className={`rounded-xl border py-3 font-bold transition ${
            value === v
              ? 'border-brand-600 bg-brand-600 text-white shadow-md shadow-brand-600/30'
              : 'border-ink-300 bg-white text-ink-700 hover:border-brand-500'
          }`}
        >
          {v ? 'Yes' : 'No'}
        </button>
      ))}
    </div>
  )
}
