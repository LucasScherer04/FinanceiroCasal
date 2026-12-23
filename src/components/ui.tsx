import type { ReactNode } from 'react'

export const fieldCls =
  'block w-full rounded-lg border border-[#b8c4be] bg-white px-3 py-2.5 text-base outline-none focus:border-brand focus:ring-1 focus:ring-brand'

export const primaryBtn =
  'rounded-lg bg-brand px-4 py-2.5 font-semibold text-white active:bg-brand-dark disabled:opacity-60'

export function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-sm text-muted">{hint}</span>}
    </label>
  )
}

interface SegmentedProps<T extends string> {
  label: string
  options: (readonly [T, string])[]
  value: T
  onChange: (value: T) => void
}

/** Escolha única entre poucas opções, lado a lado. */
export function Segmented<T extends string>({ label, options, value, onChange }: SegmentedProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex overflow-hidden rounded-lg border border-[#b8c4be]">
      {options.map(([key, text]) => (
        <button
          key={key}
          type="button"
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className={`min-h-11 flex-1 border-l border-[#b8c4be] px-1 text-sm font-medium -outline-offset-2 first:border-l-0 ${
            value === key ? 'bg-ink text-white' : 'bg-white text-muted active:bg-wash'
          }`}
        >
          {text}
        </button>
      ))}
    </div>
  )
}
