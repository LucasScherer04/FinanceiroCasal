import type { Profile } from '../types'

/** Bolinha com a inicial, na cor da pessoa. */
export function Avatar({ profile, className = 'h-10 w-10' }: { profile?: Profile; className?: string }) {
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full font-semibold text-white ${className}`}
      style={{ background: profile?.color ?? '#64748b' }}
    >
      {profile?.name.charAt(0).toUpperCase() ?? '?'}
    </span>
  )
}
