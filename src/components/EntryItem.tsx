import { Link } from 'react-router'
import { formatBRL, formatDate, signedAmount } from '../lib/format'
import { Avatar } from './Avatar'
import { ENTRY_TYPE_LABEL, type Destination, type Entry, type Profile } from '../types'

interface Props {
  entry: Entry
  profile?: Profile
  destination?: Destination
  editable: boolean
}

export function EntryItem({ entry, profile, destination, editable }: Props) {
  const value = signedAmount(entry)
  const content = (
    <div className="flex items-start gap-3 py-3">
      <Avatar profile={profile} className="mt-0.5 h-10 w-10" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{destination?.name ?? ENTRY_TYPE_LABEL[entry.type]}</p>
        <p className="text-sm text-muted">
          {/* depósito é o caso comum e já tem o "+"; só os outros tipos são nomeados */}
          {destination && entry.type !== 'deposito' && `${ENTRY_TYPE_LABEL[entry.type]} · `}
          {profile?.name ?? 'Alguém'}, <span className="whitespace-nowrap">{formatDate(entry.date)}</span>
        </p>
        {entry.note && <p className="text-sm break-words text-muted">{entry.note}</p>}
      </div>
      <p className={`shrink-0 font-semibold tabular-nums ${value < 0 ? 'text-out' : 'text-brand'}`}>
        {value < 0 ? '−' : '+'}
        {formatBRL(Math.abs(value))}
      </p>
    </div>
  )
  return editable ? (
    <Link to={`/editar/${entry.id}`} className="block active:bg-wash">
      {content}
    </Link>
  ) : (
    content
  )
}
