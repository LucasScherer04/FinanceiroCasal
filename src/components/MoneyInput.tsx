import { formatBRL } from '../lib/format'

interface Props {
  cents: number
  onChange: (cents: number) => void
}

/** Campo de valor estilo app de banco: digita só números e preenche da direita. */
export function MoneyInput({ cents, onChange }: Props) {
  return (
    <input
      inputMode="numeric"
      autoComplete="off"
      aria-label="Valor"
      className="w-full border-b-2 border-current bg-transparent pb-2 text-[2.5rem] leading-tight font-bold tracking-tight tabular-nums outline-none"
      value={formatBRL(cents / 100)}
      onChange={(e) => {
        const digits = e.target.value.replace(/\D/g, '').slice(0, 11)
        onChange(Number(digits || '0'))
      }}
    />
  )
}
