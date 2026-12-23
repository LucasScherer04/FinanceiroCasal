import { useEffect, useState, type FormEvent } from 'react'
import { DestinationIcon } from '../components/DestinationIcon'
import { Field, Segmented, fieldCls, primaryBtn } from '../components/ui'
import { useData } from '../hooks/useData'
import { formatBRL } from '../lib/format'
import { supabase } from '../lib/supabase'
import { DESTINATION_LABEL, rateLabel, type Destination, type DestinationKind } from '../types'

// sem verde nem laranja: são as cores do próprio app
const COLORS: [hex: string, name: string][] = [
  ['#2563eb', 'Azul'],
  ['#0284c7', 'Azul-claro'],
  ['#7c3aed', 'Roxo'],
  ['#db2777', 'Rosa'],
  ['#9f1239', 'Vinho'],
  ['#475569', 'Grafite'],
]

const section = 'mb-10 space-y-4'
const heading = 'border-b border-ink pb-2 text-lg font-bold'

type RateMode = 'cdi' | 'fixa' | 'nenhum'
interface Rate {
  mode: RateMode
  value: string
}

const DEFAULT_RATE: Record<DestinationKind, Rate> = {
  caixinha: { mode: 'cdi', value: '100' },
  investimento: { mode: 'cdi', value: '100' },
  fgts: { mode: 'fixa', value: '3' },
}

const fmtNum = (v: number) => String(v).replace('.', ',')

function rateOf(d: Destination): Rate {
  if (d.cdi_percent && d.cdi_percent > 0) return { mode: 'cdi', value: fmtNum(d.cdi_percent) }
  if (d.annual_rate && d.annual_rate > 0) return { mode: 'fixa', value: fmtNum(d.annual_rate) }
  return { mode: 'nenhum', value: '' }
}

/** Converte o formulário nas colunas do banco; null = valor inválido. */
function rateToColumns(r: Rate): { cdi_percent: number | null; annual_rate: number | null } | null {
  if (r.mode === 'nenhum') return { cdi_percent: null, annual_rate: null }
  const n = Number(r.value.trim().replace('%', '').replace(',', '.'))
  const max = r.mode === 'cdi' ? 1000 : 100
  if (!r.value.trim() || !Number.isFinite(n) || n <= 0 || n > max) return null
  return r.mode === 'cdi' ? { cdi_percent: n, annual_rate: null } : { cdi_percent: null, annual_rate: n }
}

const RATE_MODES: [RateMode, string][] = [
  ['cdi', '% do CDI'],
  ['fixa', 'Taxa fixa a.a.'],
  ['nenhum', 'Manual'],
]

function RateInput({ rate, onChange }: { rate: Rate; onChange: (r: Rate) => void }) {
  return (
    <div className="space-y-2">
      <Segmented
        label="Como rende"
        options={RATE_MODES}
        value={rate.mode}
        onChange={(m) =>
          onChange({ mode: m, value: m === rate.mode ? rate.value : m === 'cdi' ? '100' : m === 'fixa' ? '3' : '' })
        }
      />
      {rate.mode !== 'nenhum' && (
        <div className="relative">
          <input
            aria-label={rate.mode === 'cdi' ? 'Porcentagem do CDI' : 'Taxa ao ano'}
            value={rate.value}
            onChange={(e) => onChange({ ...rate, value: e.target.value })}
            inputMode="decimal"
            className={`${fieldCls} pr-24`}
          />
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted">
            {rate.mode === 'cdi' ? '% do CDI' : '% ao ano'}
          </span>
        </div>
      )}
    </div>
  )
}

export function Settings() {
  const { me, goal, destinations, entries, reload } = useData()
  const [msg, setMsg] = useState<string | null>(null)

  // perfil
  const [name, setName] = useState(me?.name ?? '')
  const [color, setColor] = useState(me?.color ?? COLORS[0][0])
  useEffect(() => {
    if (me) {
      setName(me.name)
      setColor(me.color)
    }
  }, [me])

  // meta
  const [title, setTitle] = useState(goal?.title ?? '')
  const [target, setTarget] = useState(String(goal?.target_amount ?? 100000))
  useEffect(() => {
    if (goal) {
      setTitle(goal.title)
      setTarget(String(goal.target_amount))
    }
  }, [goal])

  // destinos
  const [destName, setDestName] = useState('')
  const [destKind, setDestKind] = useState<DestinationKind>('caixinha')
  const [destRate, setDestRate] = useState<Rate>(DEFAULT_RATE.caixinha)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editRate, setEditRate] = useState<Rate>(DEFAULT_RATE.caixinha)

  function changeKind(kind: DestinationKind) {
    setDestKind(kind)
    setDestRate(DEFAULT_RATE[kind])
    if (kind === 'fgts' && !destName.trim()) setDestName('FGTS')
  }

  async function run(promise: PromiseLike<{ error: { message: string } | null }>, ok: string) {
    const { error } = await promise
    setMsg(error ? `Erro: ${error.message}` : ok)
    if (!error) await reload()
  }

  function saveProfile(e: FormEvent) {
    e.preventDefault()
    if (!me) return
    run(supabase.from('profiles').update({ name: name.trim(), color }).eq('id', me.id), 'Perfil salvo!')
  }

  function saveGoal(e: FormEvent) {
    e.preventDefault()
    const value = Number(target.replace(/\./g, '').replace(',', '.'))
    if (!goal || !(value > 0)) return setMsg('Valor da meta inválido.')
    run(supabase.from('goals').update({ title: title.trim(), target_amount: value }).eq('id', goal.id), 'Meta salva!')
  }

  function addDestination(e: FormEvent) {
    e.preventDefault()
    if (!destName.trim()) return
    const cols = rateToColumns(destRate)
    if (!cols) return setMsg('Rendimento inválido. Use um número, ex.: 100 ou 110,5.')
    run(supabase.from('destinations').insert({ name: destName.trim(), kind: destKind, ...cols }), 'Destino adicionado!')
    setDestName('')
    setDestKind('caixinha')
    setDestRate(DEFAULT_RATE.caixinha)
  }

  function saveRate(id: string) {
    const cols = rateToColumns(editRate)
    if (!cols) return setMsg('Rendimento inválido.')
    run(supabase.from('destinations').update(cols).eq('id', id), 'Rendimento atualizado!')
    setEditingId(null)
  }

  function removeDestination(id: string, label: string) {
    const used = entries.some((e) => e.destination_id === id)
    const warn = used ? '\n\nOs lançamentos dele continuam, mas ficam sem destino.' : ''
    if (!confirm(`Remover "${label}"?${warn}`)) return
    run(supabase.from('destinations').delete().eq('id', id), 'Destino removido.')
  }

  return (
    <div className="pt-safe px-5">
      <h1 className="pt-6 pb-5 text-2xl font-bold tracking-tight">Ajustes</h1>

      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-24 z-10 mx-auto max-w-md px-5">
        {msg && (
          <button
            type="button"
            onClick={() => setMsg(null)}
            className="pointer-events-auto flex w-full items-center justify-between gap-3 rounded-lg bg-ink px-4 py-3 text-left text-white"
          >
            {msg}
            <span className="shrink-0 text-sm font-semibold underline">Fechar</span>
          </button>
        )}
      </div>

      <form onSubmit={saveProfile} className={section}>
        <h2 className={heading}>Meu perfil</h2>
        <Field label="Nome">
          <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={30} className={fieldCls} />
        </Field>
        <div>
          <p className="text-sm font-medium">Minha cor</p>
          <div role="group" aria-label="Minha cor" className="mt-2 flex flex-wrap gap-2.5">
            {COLORS.map(([hex, colorName]) => (
              <button
                key={hex}
                type="button"
                aria-label={colorName}
                aria-pressed={color === hex}
                onClick={() => setColor(hex)}
                className={`h-11 w-11 rounded-full ${color === hex ? 'ring-2 ring-ink ring-offset-2' : ''}`}
                style={{ background: hex }}
              />
            ))}
          </div>
        </div>
        <button className={primaryBtn}>Salvar perfil</button>
      </form>

      <form onSubmit={saveGoal} className={section}>
        <h2 className={heading}>Meta</h2>
        <Field label="Nome da meta">
          <input value={title} onChange={(e) => setTitle(e.target.value)} required className={fieldCls} />
        </Field>
        <Field label="Valor (R$)" hint={`Atual: ${formatBRL(goal?.target_amount ?? 0)}`}>
          <input value={target} onChange={(e) => setTarget(e.target.value)} inputMode="decimal" required className={fieldCls} />
        </Field>
        <button className={primaryBtn}>Salvar meta</button>
      </form>

      <section className="mb-10">
        <h2 className={heading}>Caixinhas, investimentos e FGTS</h2>
        {destinations.length === 0 && <p className="mt-3 text-muted">Nenhum cadastrado.</p>}
        <ul className="divide-y divide-line">
          {destinations.map((d) => {
            const label = rateLabel(d)
            return (
              <li key={d.id} className="py-3">
                <div className="flex items-start gap-3">
                  <DestinationIcon kind={d.kind} className="mt-0.5 h-5 w-5" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{d.name}</p>
                    <p className="text-sm text-muted">{label ? `Rende ${label}` : 'Rendimento manual'}</p>
                    <div className="-mb-2 -ml-2 flex text-sm font-medium">
                      <button
                        type="button"
                        aria-expanded={editingId === d.id}
                        onClick={() => {
                          setEditingId(editingId === d.id ? null : d.id)
                          setEditRate(rateOf(d))
                        }}
                        className="min-h-11 px-2 text-brand"
                      >
                        {editingId === d.id ? 'Cancelar' : 'Mudar rendimento'}
                      </button>
                      <button type="button" onClick={() => removeDestination(d.id, d.name)} className="min-h-11 px-2 text-out">
                        Remover
                      </button>
                    </div>
                  </div>
                </div>
                {editingId === d.id && (
                  <div className="mt-3 mb-1 space-y-2">
                    <RateInput rate={editRate} onChange={setEditRate} />
                    <button type="button" onClick={() => saveRate(d.id)} className={primaryBtn}>Salvar rendimento</button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      <form onSubmit={addDestination} className={section}>
        <h2 className={heading}>Adicionar onde guardar</h2>
        <Segmented
          label="Tipo"
          options={Object.entries(DESTINATION_LABEL) as [DestinationKind, string][]}
          value={destKind}
          onChange={changeKind}
        />
        <Field label="Nome">
          <input
            value={destName}
            onChange={(e) => setDestName(e.target.value)}
            className={fieldCls}
            placeholder={destKind === 'fgts' ? 'Ex.: FGTS Lucas' : destKind === 'caixinha' ? 'Ex.: Caixinha Nubank' : 'Ex.: CDB Inter'}
          />
        </Field>
        <div>
          <p className="mb-1 text-sm font-medium">Como rende</p>
          <RateInput rate={destRate} onChange={setDestRate} />
          <p className="mt-2 text-sm text-muted">
            {destKind === 'fgts'
              ? 'O FGTS rende 3% ao ano + TR. Deixamos 3% a.a.; para incluir a TR, aumente a taxa (ex.: 4,5). Lance como depósito o saldo atual do extrato do FGTS e, depois, os depósitos mensais. A distribuição de lucros anual pode ser lançada como "Rendimento".'
              : 'Ex.: Caixinha Nubank = 100% do CDI, CDB 110% = 110. "Manual" para o que não rende sozinho (ex.: ações).'}
          </p>
        </div>
        <button className={primaryBtn}>Adicionar</button>
      </form>

      <button
        onClick={() => supabase.auth.signOut()}
        className="mb-6 min-h-12 w-full rounded-lg border border-[#b8c4be] font-medium active:bg-wash"
      >
        Sair da conta
      </button>
    </div>
  )
}
