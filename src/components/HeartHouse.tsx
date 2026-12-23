import { useId } from 'react'

const HEART =
  'M100 178C40 135 4 100 4 56C4 26 27 4 55 4C74 4 91 14 100 30C109 14 126 4 145 4C173 4 196 26 196 56C196 100 160 135 100 178Z'

/**
 * Altura (y) em que o coração tem 0%, 5%, 10%… 100% da sua ÁREA preenchida, de baixo para cima.
 * A ponta é estreita: encher pela altura faria a parte de quem fica embaixo parecer menor do que é.
 */
const LEVELS = [178, 148, 136, 125, 117, 109, 101, 94, 88, 81, 75, 69, 62, 56, 50, 44, 38, 31, 24, 17, 4]

function levelY(fraction: number) {
  const pos = Math.min(1, Math.max(0, fraction)) * (LEVELS.length - 1)
  const i = Math.min(LEVELS.length - 2, Math.floor(pos))
  return LEVELS[i] + (LEVELS[i + 1] - LEVELS[i]) * (pos - i)
}

interface Props {
  target: number
  parts: { color: string; value: number }[]
  /** Texto para leitores de tela; sem ele, a casa é só decorativa. */
  label?: string
  /** Porcentagem escrita no meio do coração. */
  text?: string
}

/** A casa da logo como progresso: o coração enche conforme a meta, na cor de quem guardou. */
export function HeartHouse({ target, parts, label, text }: Props) {
  const clipId = useId()
  let acc = 0
  const fills = parts.map((p) => {
    const bottom = levelY(acc)
    acc += target > 0 ? Math.max(0, p.value / target) : 0
    const top = levelY(acc)
    return { color: p.color, top, height: bottom - top }
  })

  return (
    <svg
      viewBox="0 0 280 212"
      className="relative mx-auto block w-full max-w-[19rem]"
      {...(label
        ? {
            role: 'progressbar',
            'aria-label': label,
            'aria-valuemin': 0,
            'aria-valuemax': 100,
            'aria-valuetext': text,
            'aria-valuenow': Math.min(100, Math.round(acc * 100)),
          }
        : { 'aria-hidden': true })}
    >
      <rect x="202" y="24" width="22" height="56" rx="4" fill="#f3d68b" />
      <path d="M34 98L140 24L246 98V212H34Z" fill="#fdeec8" />
      <path
        d="M14 104L140 16L266 104"
        fill="none"
        stroke="var(--color-roof)"
        strokeWidth={16}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <g transform="translate(62 62) scale(0.78)">
        <clipPath id={clipId}>
          <path d={HEART} />
        </clipPath>
        <path d={HEART} fill="#dbe4df" />
        <g clipPath={`url(#${clipId})`}>
          {fills.map((f, i) => (
            <rect key={i} x="0" y={f.top} width="200" height={f.height} fill={f.color} />
          ))}
        </g>
        {/* contorno branco: o número continua legível quando a cor sobe por trás dele */}
        {text && (
          <text
            x="100"
            y="94"
            textAnchor="middle"
            fontSize="34"
            fontWeight="700"
            letterSpacing="-1"
            fill="var(--color-ink)"
            stroke="#fff"
            strokeWidth="7"
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            {text}
          </text>
        )}
      </g>
    </svg>
  )
}
