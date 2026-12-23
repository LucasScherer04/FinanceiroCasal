import { useMemo, useState } from 'react'
import { EntryItem } from '../components/EntryItem'
import { fieldCls } from '../components/ui'
import { useData } from '../hooks/useData'
import { formatBRL, formatMonth, sumEntries } from '../lib/format'
import { ENTRY_TYPE_LABEL, type Entry, type EntryType } from '../types'

export function History() {
  const { entries, profiles, destinations, me } = useData()
  const [person, setPerson] = useState('')
  const [type, setType] = useState<EntryType | ''>('')

  const groups = useMemo(() => {
    const filtered = entries.filter((e) => (!person || e.user_id === person) && (!type || e.type === type))
    const map = new Map<string, Entry[]>()
    for (const e of filtered) {
      const key = e.date.slice(0, 7)
      map.set(key, [...(map.get(key) ?? []), e])
    }
    return [...map.entries()]
  }, [entries, person, type])

  return (
    <div className="pt-safe px-5">
      <h1 className="pt-6 pb-4 text-2xl font-bold tracking-tight">Histórico</h1>
      <div className="mb-7 grid grid-cols-2 gap-2">
        <select aria-label="Pessoa" value={person} onChange={(e) => setPerson(e.target.value)} className={fieldCls}>
          <option value="">Nós dois</option>
          {profiles.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
        <select aria-label="Tipo" value={type} onChange={(e) => setType(e.target.value as EntryType | '')} className={fieldCls}>
          <option value="">Tudo</option>
          {Object.entries(ENTRY_TYPE_LABEL).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </div>

      {groups.length === 0 && (
        <p className="text-muted">
          {entries.length === 0 ? 'Nenhum lançamento ainda.' : 'Nenhum lançamento com esses filtros.'}
        </p>
      )}

      {groups.map(([month, list]) => (
        <section key={month} className="mb-8">
          <div className="flex items-baseline justify-between gap-3 border-b border-ink pb-2">
            <h2 className="text-lg font-bold">{formatMonth(`${month}-01`)}</h2>
            <span className="font-semibold tabular-nums">{formatBRL(sumEntries(list))}</span>
          </div>
          <div className="divide-y divide-line">
            {list.map((e) => (
              <EntryItem
                key={e.id}
                entry={e}
                profile={profiles.find((p) => p.id === e.user_id)}
                destination={destinations.find((d) => d.id === e.destination_id)}
                editable={e.user_id === me?.id}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
