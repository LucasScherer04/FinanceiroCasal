import { Link } from 'react-router'
import { Avatar } from '../components/Avatar'
import { DestinationIcon } from '../components/DestinationIcon'
import { EntryItem } from '../components/EntryItem'
import { HeartHouse } from '../components/HeartHouse'
import { Logo } from '../components/Logo'
import { useData } from '../hooks/useData'
import { useYields } from '../hooks/useYields'
import { formatBRL, formatDate, sumEntries } from '../lib/format'
import { rateLabel } from '../types'

const pctFmt = (v: number) => v.toLocaleString('pt-BR', { maximumFractionDigits: 2 })
/** Valor redondo sem centavos: R$ 100.000 */
const shortBRL = (v: number) => formatBRL(v).replace(/,00$/, '')

export function Dashboard() {
  const { goal, profiles, entries, destinations, me } = useData()
  const y = useYields()
  const target = goal?.target_amount ?? 100000
  const total = sumEntries(entries) + y.total
  const pct = Math.max(0, (total / target) * 100)
  const remaining = Math.max(0, target - total)

  const perPerson = profiles.map((p) => {
    const yieldValue = y.byUser(p.id)
    return {
      profile: p,
      yieldValue,
      value: sumEntries(entries.filter((e) => e.user_id === p.id)) + yieldValue,
    }
  })

  const perDestination = destinations
    .map((d) => {
      const yieldValue = y.byDest(d.id)
      return { d, yieldValue, value: sumEntries(entries.filter((e) => e.destination_id === d.id)) + yieldValue }
    })
    .filter((x) => Math.abs(x.value) >= 0.005)
    .sort((a, b) => b.value - a.value)

  return (
    <div>
      <header className="pt-safe bg-brand px-5 text-white">
        <div className="flex items-center gap-2.5 pt-5">
          <Logo className="h-8 w-8" />
          <h1 className="min-w-0 truncate font-medium">{goal?.title ?? 'Nosso apartamento'}</h1>
        </div>
        <p className="mt-5 text-[2.5rem] leading-none font-bold tracking-tight tabular-nums">{formatBRL(total)}</p>
        <p className="mt-2 mb-5">
          {remaining > 0 ? `Faltam ${formatBRL(remaining)} para ${shortBRL(target)}` : `Meta de ${shortBRL(target)} batida!`}
        </p>
        <HeartHouse
          label="Progresso da meta"
          text={`${pct.toFixed(1).replace('.', ',')}%`}
          target={target}
          parts={perPerson.map(({ profile, value }) => ({ color: profile.color, value }))}
        />
      </header>

      <section className="mx-5 mt-7">
        <h2 className="text-lg font-bold">Quanto cada um guardou</h2>
        <ul className="mt-1 divide-y divide-line">
          {perPerson.map(({ profile, value, yieldValue }) => (
            <li key={profile.id} className="flex items-center gap-3 py-3.5">
              <Avatar profile={profile} className="h-11 w-11 text-lg" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{profile.name}</p>
                <p className="text-sm text-muted tabular-nums">
                  {total > 0 ? Math.round((value / total) * 100) : 0}% do total
                </p>
              </div>
              <div className="shrink-0 text-right tabular-nums">
                <p className="text-xl leading-6 font-bold tracking-tight">{formatBRL(value)}</p>
                {yieldValue > 0.005 && <p className="text-sm text-brand">rendeu {formatBRL(yieldValue)}</p>}
              </div>
            </li>
          ))}
        </ul>
      </section>

      {perDestination.length > 0 && (
        <section className="mx-5 mt-9">
          <h2 className="text-lg font-bold">Onde está o dinheiro</h2>
          <ul className="mt-1 divide-y divide-line">
            {perDestination.map(({ d, value, yieldValue }) => (
              <li key={d.id} className="flex items-start gap-3 py-3">
                <DestinationIcon kind={d.kind} className="mt-0.5 h-5 w-5" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{d.name}</p>
                  {rateLabel(d) && <p className="text-sm text-muted">{rateLabel(d)}</p>}
                </div>
                <div className="shrink-0 text-right tabular-nums">
                  <p className="font-semibold">{formatBRL(value)}</p>
                  {yieldValue > 0.005 && <p className="text-sm text-brand">rendeu {formatBRL(yieldValue)}</p>}
                </div>
              </li>
            ))}
          </ul>
          {y.total > 0.005 && (
            <p className="flex justify-between gap-3 border-t border-ink pt-3 text-sm">
              <span>Rendimento somado</span>
              <span className="font-semibold text-brand tabular-nums">{formatBRL(y.total)}</span>
            </p>
          )}
          <p className="mt-2 text-sm text-muted empty:hidden">
            {y.status === 'loading' && 'Atualizando CDI…'}
            {y.status === 'error' && 'Não foi possível buscar o CDI agora; o rendimento será atualizado depois.'}
            {y.status === 'ok' &&
              y.cdiAnnual != null &&
              `Estimativa bruta, antes do IR. CDI de ${pctFmt(y.cdiAnnual)}% a.a., atualizado até ${y.lastRateDate ? formatDate(y.lastRateDate) : '—'}.`}
          </p>
        </section>
      )}

      <section className="mx-5 mt-9">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Últimos lançamentos</h2>
          {entries.length > 0 && (
            <Link to="/historico" className="-mr-2 px-2 py-2 text-sm font-semibold text-brand">
              Ver todos
            </Link>
          )}
        </div>
        {entries.length === 0 ? (
          <p className="mt-1 text-muted">
            Nenhum lançamento ainda. Toque em Lançar para registrar o primeiro depósito e começar a encher o coração.
          </p>
        ) : (
          <div className="divide-y divide-line">
            {entries.slice(0, 5).map((e) => (
              <EntryItem
                key={e.id}
                entry={e}
                profile={profiles.find((p) => p.id === e.user_id)}
                destination={destinations.find((d) => d.id === e.destination_id)}
                editable={e.user_id === me?.id}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
