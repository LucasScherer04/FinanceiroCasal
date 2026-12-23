import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { MoneyInput } from '../components/MoneyInput'
import { Field, Segmented, fieldCls, primaryBtn } from '../components/ui'
import { useData } from '../hooks/useData'
import { todayISO } from '../lib/format'
import { supabase } from '../lib/supabase'
import { hasAutoYield } from '../lib/yield'
import { ENTRY_TYPE_LABEL, rateLabel, type EntryType } from '../types'

const TYPES: EntryType[] = ['deposito', 'rendimento', 'retirada']

export function EntryForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { entries, destinations, goal, me, reload } = useData()
  const existing = id ? entries.find((e) => e.id === id) : undefined

  const [type, setType] = useState<EntryType>(existing?.type ?? 'deposito')
  const [cents, setCents] = useState(existing ? Math.round(existing.amount * 100) : 0)
  const [date, setDate] = useState(existing?.date ?? todayISO())
  const [destinationId, setDestinationId] = useState(existing?.destination_id ?? destinations[0]?.id ?? '')
  const [note, setNote] = useState(existing?.note ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // caixinha que rende pelo CDI: rendimento é automático, então não oferecemos lançar à mão
  const selectedDest = destinations.find((d) => d.id === destinationId)
  const autoYield = selectedDest ? hasAutoYield(selectedDest) : false
  const isFgts = selectedDest?.kind === 'fgts'
  // FGTS mantém "Rendimento" para lançar a distribuição de lucros anual
  const types = autoYield && !isFgts && type !== 'rendimento' ? TYPES.filter((t) => t !== 'rendimento') : TYPES

  if (id && !existing) {
    return <p className="p-6 text-center text-muted">Lançamento não encontrado.</p>
  }
  if (existing && existing.user_id !== me?.id) {
    return <p className="p-6 text-center text-muted">Você só pode editar seus próprios lançamentos.</p>
  }

  async function save(e: FormEvent) {
    e.preventDefault()
    if (cents <= 0) return setError('Informe um valor.')
    if (!goal) return setError('Nenhuma meta cadastrada. Rode o SQL inicial no Supabase.')
    setBusy(true)
    setError(null)
    const payload = {
      type,
      amount: cents / 100,
      date,
      destination_id: destinationId || null,
      note: note.trim() || null,
      goal_id: goal.id,
    }
    const { error } = existing
      ? await supabase.from('entries').update(payload).eq('id', existing.id)
      : await supabase.from('entries').insert(payload)
    if (error) {
      setError(error.message)
      setBusy(false)
      return
    }
    await reload()
    navigate(-1)
  }

  async function remove() {
    if (!existing || !confirm('Apagar este lançamento?')) return
    setBusy(true)
    const { error } = await supabase.from('entries').delete().eq('id', existing.id)
    if (error) {
      setError(error.message)
      setBusy(false)
      return
    }
    await reload()
    navigate(-1)
  }

  return (
    <form onSubmit={save} className="pt-safe mx-auto max-w-md px-5 pb-8">
      <div className="flex items-center justify-between gap-3 pt-4 pb-5">
        <h1 className="text-2xl font-bold tracking-tight">{existing ? 'Editar lançamento' : 'Novo lançamento'}</h1>
        <button type="button" onClick={() => navigate(-1)} className="-mr-2 min-h-11 px-2 font-medium text-muted">
          Cancelar
        </button>
      </div>

      <Segmented
        label="Tipo de lançamento"
        options={types.map((t) => [t, ENTRY_TYPE_LABEL[t]] as const)}
        value={type}
        onChange={setType}
      />

      <div className={`my-8 ${type === 'retirada' ? 'text-out' : 'text-brand'}`}>
        <MoneyInput cents={cents} onChange={setCents} />
      </div>

      <div className="space-y-5">
        {destinations.length === 0 ? (
          <p>
            Nenhuma caixinha cadastrada.{' '}
            <Link to="/ajustes" className="font-semibold text-brand underline">Cadastrar</Link>
          </p>
        ) : (
          <div>
            <Field label="Onde">
              <select value={destinationId} onChange={(e) => setDestinationId(e.target.value)} className={fieldCls}>
                <option value="">Não informar</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                    {rateLabel(d) ? ` (${rateLabel(d)})` : ''}
                  </option>
                ))}
              </select>
            </Field>
            {autoYield && (
              <p className="mt-1.5 text-sm text-muted">
                Rende {rateLabel(selectedDest!)}: o rendimento é calculado sozinho, todo dia.
                {isFgts && ' Use "Rendimento" só para a distribuição de lucros anual do FGTS.'}
              </p>
            )}
            {autoYield && !isFgts && type === 'rendimento' && (
              <p className="mt-1.5 text-sm font-medium text-amber-800">
                Atenção: esta caixinha já rende automaticamente; lançar rendimento à mão vai contar em dobro.
              </p>
            )}
          </div>
        )}
        <Field label="Data">
          <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className={fieldCls} />
        </Field>
        <Field label="Observação (opcional)">
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={120}
            placeholder="Ex.: 13º salário"
            className={fieldCls}
          />
        </Field>
      </div>

      {error && <p role="alert" className="mt-5 font-medium text-out">{error}</p>}

      <button disabled={busy} className={`${primaryBtn} mt-7 min-h-12 w-full`}>
        {busy ? 'Salvando…' : existing ? 'Salvar alterações' : `Salvar ${ENTRY_TYPE_LABEL[type].toLowerCase()}`}
      </button>
      {existing && (
        <button type="button" onClick={remove} disabled={busy} className="mt-2 min-h-12 w-full font-medium text-out">
          Apagar lançamento
        </button>
      )}
    </form>
  )
}
