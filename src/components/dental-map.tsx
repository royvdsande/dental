import { dentition, tooth } from '@/lib/dentition'

// Crown outlines are schematic occlusal symbols, not patient anatomy.
const crowns = [
  '',
  'M-17 -9 Q-19 -15 -10 -15 L11 -15 Q19 -14 17 -8 Q14 8 4 12 Q0 14 -5 12 Q-15 7 -17 -9Z',
  'M-14 -7 Q-16 -14 -9 -14 L8 -14 Q16 -13 14 -5 Q10 13 0 14 Q-11 13 -14 -7Z',
  'M0 -18 Q6 -17 15 -7 Q18 -2 12 6 Q4 18 0 18 Q-8 17 -15 5 Q-20 -6 0 -18Z',
  'M0 -20 Q18 -17 16 -1 Q17 17 2 20 Q-17 19 -16 0 Q-18 -14 0 -20Z',
  'M-3 -19 Q15 -19 16 -3 Q18 18 1 19 Q-17 17 -16 1 Q-17 -17 -3 -19Z',
  'M-21 -10 Q-20 -23 -3 -20 Q14 -23 20 -13 Q25 -4 19 10 Q16 22 3 20 Q-17 24 -20 11 Q-23 0 -21 -10Z',
  'M-19 -12 Q-15 -22 0 -19 Q19 -22 20 -9 Q23 10 14 17 Q0 22 -13 18 Q-23 14 -19 -12Z',
  'M-18 -8 Q-16 -19 -5 -18 Q15 -21 19 -7 Q20 9 10 16 Q0 22 -13 14 Q-21 7 -18 -8Z',
]
const permanent = [
  [21, 34, 6],
  [59, 42, 19],
  [91, 61, 40],
  [115, 91, 59],
  [131, 126, 72],
  [141, 169, 80],
  [146, 216, 86],
  [147, 261, 90],
]
const deciduous = [
  [22, 40, 9],
  [64, 55, 31],
  [98, 90, 58],
  [119, 137, 76],
  [125, 192, 87],
]
export function DentalMap({
  primary,
  selected,
  answer,
  pick,
  labels,
  names,
}: {
  primary: boolean
  selected: number
  answer?: number
  pick: (id: number) => void
  labels: boolean
  names: string[]
}) {
  const height = primary ? 466 : 600
  return (
    <div className="archMap" style={{ aspectRatio: '400 / ' + height }}>
      <svg aria-hidden viewBox={'0 0 400 ' + height}>
        <defs>
          <radialGradient id="ivory" cx=".43" cy=".35" r=".72">
            <stop stopColor="#fff" />
            <stop offset=".68" stopColor="#fcfaf5" />
            <stop offset="1" stopColor="#d7d0c3" />
          </radialGradient>
        </defs>
        <path
          d={'M200 6V' + (height - 6) + 'M10 ' + height / 2 + 'H390'}
          stroke="currentColor"
          opacity=".14"
          strokeDasharray="4 5"
        />
        <g textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="500">
          {names.map((name, i) => (
            <text
              key={name}
              x={[200, 200, 76, 324][i]}
              y={[height * 0.31, height * 0.71, height / 2 + 5, height / 2 + 5][i]}
            >
              <tspan stroke="var(--map-bg)" strokeWidth="9" paintOrder="stroke">
                {name}
              </tspan>
            </text>
          ))}
        </g>
      </svg>
      {dentition(primary).map((id) => {
        const { position, kind, right, upper } = tooth(id)
        const [x, y, a] = (primary ? deciduous : permanent)[position - 1],
          sign = right ? -1 : 1
        const active = selected === id,
          correct = answer === id
        return (
          <button
            key={id}
            type="button"
            aria-label={
              labels
                ? 'FDI ' + id
                : names[upper ? 0 : 1] + ' ' + names[right ? 2 : 3] + ' ' + position
            }
            aria-pressed={active}
            data-result={correct ? 'yes' : answer && active ? 'no' : undefined}
            disabled={!!answer}
            style={{
              left: (200 + x * sign) / 4 + '%',
              top: ((upper ? y : height - y) * 100) / height + '%',
            }}
            onClick={() => pick(id)}
          >
            <svg viewBox="-25 -25 50 50" aria-hidden>
              <g transform={'scale(' + sign + ' ' + (upper ? 1 : -1) + ') rotate(' + a + ')'}>
                <path className="enamel" d={crowns[kind]} />
                <path
                  fill="none"
                  stroke="currentColor"
                  opacity=".48"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  d={
                    kind <= 2
                      ? 'M-10 -6 Q0 1 10 -6 M-7 0 Q0 9 7 0'
                      : kind === 3
                        ? 'M-10 -3 L0 -10 L10 -3 M0 -10 V9'
                        : kind < 6
                          ? 'M-10 -6 L-7 0 L-11 6 M-7 0 Q0 3 7 0 L10 -6 M7 0 L10 6'
                          : 'M-14 -5 L-10 0 L-13 6 M-10 0 L-3 2 L4 -1 L11 0 L14 5 M11 0 L14 -6 M-3 2 Q-6 7 -4 15 M4 -1 Q1 -6 4 -14'
                  }
                />
              </g>
            </svg>
            {labels && (
              <span
                style={{
                  left: 50 + sign * 72 * Math.sin((a * Math.PI) / 180) + '%',
                  top: 50 + (upper ? -1 : 1) * 64 * Math.cos((a * Math.PI) / 180) + '%',
                }}
              >
                {id}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
