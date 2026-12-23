import type { DestinationKind } from '../types'

const PATHS: Record<DestinationKind, string> = {
  caixinha:
    'M11 17h3v2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3a3.16 3.16 0 0 0 2-2h1a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1h-1a5 5 0 0 0-2-4V3a4 4 0 0 0-3.2 1.6l-.3.4H11a6 6 0 0 0-6 6v1a5 5 0 0 0 2 4v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1zM16 10h.01M2 8v1a2 2 0 0 0 2 2h1',
  investimento: 'M22 7l-8.5 8.5-5-5L2 17M16 7h6v6',
  fgts: 'M3 21h18M6 17v-7M10 17v-7M14 17v-7M18 17v-7M12 3l8 4H4z',
}

export function DestinationIcon({ kind, className = 'h-5 w-5' }: { kind: DestinationKind; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={`shrink-0 text-muted ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={PATHS[kind]} />
    </svg>
  )
}
