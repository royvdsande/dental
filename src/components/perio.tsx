'use client'
import { useState } from 'react'
import { useLocale } from 'next-intl'
import { motion } from 'motion/react'
import { Button, Input } from '@heroui/react'
import { ArrowLeft, RotateCcw } from 'lucide-react'
import './lab.css'

// Synthetic diagrams only. Gingival margins are at or apical to the CEJ.
const examples = [
  [3, 0],
  [4, 2],
  [2, 4],
  [6, 1],
  [5, 0],
  [3, 3],
]
export function Perio({ close }: { close: () => void }) {
  const nl = useLocale() === 'nl'
  const l = (en: string, n: string) => (nl ? n : en)
  const [exercise, setExercise] = useState(false),
    [step, next] = useState(0),
    [score, setScore] = useState(0)
  const [depth, setDepth] = useState(4),
    [recession, setRecession] = useState(2)
  const [answers, grade] = useState<number[]>()
  const finished = step === examples.length
  const [pd, r] = exercise && !finished ? examples[step] : [depth, recession]
  const margin = 145 + r * 24,
    base = margin + pd * 24
  const values = [pd, r, pd + r]
  const names = [
    l('Probing depth', 'Sondeerdiepte'),
    l('Recession', 'Recessie'),
    l('Clinical attachment level', 'Klinisch aanhechtingsniveau'),
  ]
  const valid = answers?.every((v, i) => v === values[i])
  function reset(on: boolean) {
    setExercise(on)
    next(0)
    setScore(0)
    grade(undefined)
  }
  return (
    <section className="lab">
      <div className="labNav">
        <Button size="sm" variant="ghost" onPress={close}>
          <ArrowLeft size={15} />
          {l('Learn', 'Leren')}
        </Button>
        <div className="segments">
          {[l('Explore', 'Verkennen'), l('Practice', 'Oefenen')].map((k, i) => (
            <button
              key={k}
              aria-pressed={exercise === !!i}
              onClick={() => {
                if (exercise !== !!i) reset(!!i)
              }}
            >
              {exercise === !!i && <motion.i layoutId="perioMode" />}
              <span>{k}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="labGrid">
        <div className="labBoard">
          <svg
            className="probeDiagram"
            viewBox="0 0 400 484"
            role="img"
            aria-label={
              l('Cross section. Scale in millimetres.', 'Doorsnede. Schaal in millimeters.') +
              ' ' +
              l('Margin', 'Gingivarand') +
              ' ' +
              pd +
              ' mm, CEJ ' +
              (pd + r) +
              ' mm'
            }
          >
            <defs>
              <linearGradient id="rootFill">
                <stop stopColor="#d1af81" />
                <stop offset=".6" stopColor="#ffedc8" />
                <stop offset="1" stopColor="#e9c997" />
              </linearGradient>
              <linearGradient id="gumFill" x2="0" y2="1">
                <stop stopColor="#ed969c" />
                <stop offset="1" stopColor="#b95365" />
              </linearGradient>
              <linearGradient id="metal">
                <stop stopColor="#748495" />
                <stop offset=".42" stopColor="#f2faff" />
                <stop offset="1" stopColor="#85929e" />
              </linearGradient>
            </defs>
            <path d="M56 145H185V405Q180 468 142 462C115 461 91 233 56 145" fill="url(#rootFill)" />
            <path
              d="M56 145C30 93 23 23 67 21Q90 21 112 32Q180 0 182 56L185 145Q114 159 56 145"
              fill="white"
              stroke="#cbc5b7"
            />
            <path d="M102 91Q130 63 144 99L148 411Q118 143 102 91" fill="#db8868" opacity=".6" />
            <path
              d={`M185 ${base} Q207 ${base} 213 ${margin + 12} Q216 ${margin - 12} 239 ${margin + 14} C293 ${margin + 86} 386 ${margin + 79} 410 ${margin + 123} V484H185Z`}
              fill="url(#gumFill)"
            />
            <rect x="190" y="-10" width="12" height={base + 10} rx="5" fill="url(#metal)" />
            {Array.from({ length: Math.min(14, Math.floor(base / 24)) + 1 }, (_, n) => (
              <g key={n} transform={'translate(190 ' + (base - n * 24) + ')'}>
                <path d="M0 0h12" stroke="#344457" strokeWidth={n % 5 ? 2 : 4} />
                <text x="-9" y="4" textAnchor="end" fill="#393128" fontSize="12">
                  {n}
                </text>
              </g>
            ))}
            {[
              [145, 'CEJ'],
              [margin, l('Margin', 'Gingivarand')],
              [base, l('Pocket base', 'Pocketbodem')],
            ].map(([y, k], i) => (
              <g key={k} transform={'translate(0 ' + y + ')'}>
                <path
                  stroke="#532f49"
                  strokeDasharray="3 3"
                  d={i === 0 ? 'M63 0H190' : 'M202 0H267'}
                />
                <text
                  x={i === 0 ? 26 : 271}
                  y="4"
                  fontSize="14"
                  fontWeight="550"
                  fill="currentColor"
                  paintOrder="stroke"
                  stroke="var(--map-bg)"
                  strokeWidth="6"
                >
                  {k}
                </text>
              </g>
            ))}
          </svg>
        </div>
        <div className="labGuide">
          <small>
            {l('Periodontology', 'Parodontologie')} ·{' '}
            {exercise && !finished
              ? step + 1 + ' / ' + examples.length
              : l('Measurement model', 'Meetmodel')}
          </small>
          <h1>
            {finished ? score + ' / ' + examples.length : l('Read the probe', 'Lees de sonde af')}
          </h1>
          <p>
            {l(
              'Each interval is 1 mm. Start at the probe tip. Read the depth at the gingival margin and the attachment level at the cementoenamel junction (CEJ).',
              'Elk streepje staat voor 1 mm. Begin bij de sondepunt. Lees de diepte af bij de gingivarand en het aanhechtingsniveau bij de glazuur-cementgrens (CEJ).',
            )}
          </p>
          {finished ? (
            <Button onPress={() => reset(true)}>
              <RotateCcw size={15} />
              {l('Repeat', 'Herhalen')}
            </Button>
          ) : exercise ? (
            <form
              key={step}
              className="probeForm"
              onSubmit={(e) => {
                e.preventDefault()
                if (answers) {
                  grade(undefined)
                  next(step + 1)
                  return
                }
                const data = new FormData(e.currentTarget)
                const a = values.map((_, i) => Number(data.get(String(i))))
                grade(a)
                if (a.every((v, i) => v === values[i])) setScore(score + 1)
              }}
            >
              {names.map((name, i) => (
                <label key={name}>
                  {name} (mm)
                  <Input
                    type="number"
                    name={String(i)}
                    min={0}
                    max={15}
                    required
                    readOnly={!!answers}
                  />
                  {answers && <b>{answers[i] === values[i] ? '✓' : '→ ' + values[i]}</b>}
                </label>
              ))}
              {answers && (
                <p role="status">
                  {valid ? l('Correct', 'Goed') : l('Check the scale', 'Controleer de schaal')}.{' '}
                  {pd} mm + {r} mm = {pd + r} mm.
                </p>
              )}
              <Button type="submit">
                {answers ? l('Continue', 'Verder') : l('Check answer', 'Controleer antwoord')}
              </Button>
            </form>
          ) : (
            <>
              <p>
                {l(
                  'Move the sliders. With recession, add the distance from the CEJ to the margin to the probing depth. Compare different depths at the same attachment level.',
                  'Verplaats de schuifregelaars. Tel bij recessie de afstand van de CEJ tot de gingivarand op bij de sondeerdiepte. Vergelijk verschillende dieptes bij hetzelfde aanhechtingsniveau.',
                )}
              </p>
              {[depth, recession].map((n, i) => (
                <label className="probeRange" key={i}>
                  {names[i]} · {n} mm
                  <input
                    type="range"
                    min={i ? 0 : 1}
                    max={i ? 4 : 7}
                    value={n}
                    onChange={(e) => (i ? setRecession : setDepth)(Number(e.target.value))}
                  />
                </label>
              ))}
              <h3>{names[2]}</h3>
              <p>
                {pd} mm + {r} mm = <b>{pd + r} mm</b>
              </p>
              <Button onPress={() => reset(true)}>
                {l('Practice six readings', 'Oefen zes metingen')}
              </Button>
            </>
          )}
          <p className="probeSource">
            {l(
              'Schematic examples with the margin at or below the CEJ. No clinical validation or diagnosis.',
              'Schematische voorbeelden met de rand op de CEJ of richting de wortelpunt. Geen klinische validatie of diagnose.',
            )}{' '}
            <a
              href="https://www.periodontalcare.sdcep.org.uk/guidance/assessment/special-tests/full-periodontal-examination/what-should-be-recorded/periodontal-parameters/"
              target="_blank"
              rel="noreferrer"
            >
              SDCEP
            </a>
          </p>
        </div>
      </div>
    </section>
  )
}
