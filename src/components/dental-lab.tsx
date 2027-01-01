'use client'
import { useState } from 'react'
import { useLocale } from 'next-intl'
import { motion } from 'motion/react'
import { Button } from '@heroui/react'
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react'
import { grade, tasks, tooth, type Task } from '@/lib/dentition'
import { DentalMap } from './dental-map'
import './lab.css'

export function DentalLab({
  close,
  record,
  initialMode,
}: {
  close: () => void
  record: (n: number) => void
  initialMode: number
}) {
  const nl = useLocale() === 'nl'
  const l = (en: string, n: string) => (nl ? n : en)
  const [primary, setPrimary] = useState(false),
    [mode, setMode] = useState(initialMode),
    [selected, pick] = useState(initialMode ? 0 : 16),
    [marks, mark] = useState(''),
    [deck, deal] = useState<Task[]>(() => (initialMode ? tasks(false, initialMode === 2) : [])),
    [index, move] = useState(0),
    [checked, check] = useState(false),
    [errors, miss] = useState<Task[]>([]),
    [start, setStart] = useState(() => Date.now()),
    [elapsed, setElapsed] = useState(0)
  const task = deck[index],
    done = mode !== 0 && !task
  const labels = [
    l('Upper', 'Boven'),
    l('Lower', 'Onder'),
    l('Right', 'Rechts'),
    l('Left', 'Links'),
  ]
  const types = nl
    ? [
        '',
        'Centrale snijtand',
        'Laterale snijtand',
        'Hoektand',
        'Eerste premolaar',
        'Tweede premolaar',
        'Eerste molaar',
        'Tweede molaar',
        'Derde molaar',
      ]
    : [
        '',
        'Central incisor',
        'Lateral incisor',
        'Canine',
        'First premolar',
        'Second premolar',
        'First molar',
        'Second molar',
        'Third molar',
      ]
  function describe(id: number) {
    const { upper, right, kind } = tooth(id)
    return (
      types[kind] +
      ' · ' +
      labels[upper ? 0 : 1].toLowerCase() +
      ' ' +
      labels[right ? 2 : 3].toLowerCase()
    )
  }
  function explain(id: number) {
    const { quadrant, position } = tooth(id)
    return l(
      'Quadrant ' + quadrant + ', position ' + position + ' counting from the midline.',
      'Kwadrant ' + quadrant + ', positie ' + position + ' vanaf de middellijn.',
    )
  }
  function reset(m: number, p = primary, review?: Task[]) {
    setStart(() => Date.now())
    setMode(m)
    setPrimary(p)
    pick(m ? 0 : p ? 55 : 16)
    mark('')
    check(false)
    miss([])
    move(0)
    deal(m ? review || tasks(p, m === 2) : [])
  }
  const id = checked ? task.id : selected
  const upper = id ? tooth(id).upper : true
  const surfaces: Record<string, string> = nl
    ? {
        M: 'Mesiaal',
        O: 'Occlusaal',
        D: 'Distaal',
        B: 'Buccaal',
        L: upper ? 'Palatinaal' : 'Linguaal',
      }
    : { M: 'Mesial', O: 'Occlusal', D: 'Distal', B: 'Buccal', L: upper ? 'Palatal' : 'Lingual' }
  const keyName = (key: string) => (key === 'L' && upper ? 'P' : key)
  const code = (keys: string) =>
    [...'MODBL']
      .filter((k) => keys.includes(k))
      .map(keyName)
      .join('')
  const pretty = (keys: string) => [...keys].map((k) => surfaces[k]).join(' + ')
  const right = id ? tooth(id).right : true
  const posterior = id && tooth(id).position > 3
  const correct = checked && grade(task, selected, marks)

  const modes = [
    l('Atlas', 'Atlas'),
    l('Find a tooth', 'Element zoeken'),
    l('Charting', 'Registreren'),
  ]
  return (
    <section className="lab">
      <div className="labNav">
        <Button variant="ghost" size="sm" onPress={close}>
          <ArrowLeft size={15} />
          {l('Learn', 'Leren')}
        </Button>
        <div className="segments">
          {modes.map((m, i) => (
            <button
              key={m}
              aria-pressed={i === mode}
              onClick={() => {
                if (i !== mode) reset(i)
              }}
            >
              {i === mode && <motion.i layoutId="atlasMode" />}
              <span>{m}</span>
            </button>
          ))}
        </div>
        <label>
          <input type="checkbox" checked={primary} onChange={() => reset(mode, !primary)} />
          {l('Primary teeth', 'Melkgebit')}
        </label>
      </div>
      <div className="labGrid">
        <div className="labBoard">
          <DentalMap
            primary={primary}
            selected={selected}
            answer={checked ? task.id : undefined}
            labels={!mode || checked}
            names={labels}
            pick={(n) => {
              if (n !== selected) {
                pick(n)
                mark('')
              }
            }}
          />
        </div>
        <div className="labGuide">
          {done ? (
            <>
              <small>{l('Round complete', 'Ronde afgerond')}</small>
              <h1>
                {deck.length - errors.length} / {deck.length} {l('correct', 'goed')}
              </h1>
              <p>
                {errors.length
                  ? l(
                      'Review the missed items at your own pace.',
                      'Oefen de gemiste vragen opnieuw in je eigen tempo.',
                    )
                  : l(
                      'All correct. Try the other dentition or a new round.',
                      'Alles goed. Probeer het andere gebit of een nieuwe ronde.',
                    )}
              </p>
              {errors.map((q) => (
                <p key={q.id}>
                  <b>
                    {q.id} {code(q.surfaces)}
                  </b>{' '}
                  · {describe(q.id)}
                </p>
              ))}
              <div className="labButtons">
                {!!errors.length && (
                  <Button onPress={() => reset(mode, primary, errors)}>
                    {l('Review mistakes', 'Fouten oefenen')}
                  </Button>
                )}
                <Button variant="secondary" onPress={() => reset(mode)}>
                  <RotateCcw size={15} />
                  {l('New round', 'Nieuwe ronde')}
                </Button>
                {elapsed > 0 && (
                  <Button
                    variant="secondary"
                    onPress={() => {
                      record(elapsed)
                      setElapsed(0)
                      setStart(() => Date.now())
                    }}
                  >
                    {l('Log time', 'Tijd invoeren')} · {elapsed} min
                  </Button>
                )}
              </div>
            </>
          ) : (
            <>
              {mode === 0 ? (
                <>
                  <small>
                    {primary
                      ? l('Primary dentition', 'Melkgebit')
                      : l('Permanent dentition', 'Blijvend gebit')}{' '}
                    · FDI {id}
                  </small>
                  <h1>{describe(id)}</h1>
                  <p>
                    {explain(id)}{' '}
                    {l(
                      'Select another tooth to compare.',
                      'Kies een ander element om te vergelijken.',
                    )}
                  </p>
                  <h3>{l('How to read the chart', 'Zo lees je de kaart')}</h3>
                  <p>
                    {l(
                      'Face the patient. Their right is on your left. Start at the upper right and follow the quadrants clockwise.',
                      'Kijk naar de patiënt. Rechts van de patiënt is links op de kaart. Begin rechtsboven bij de patiënt en volg de kwadranten met de klok mee.',
                    )}
                  </p>
                  <p>
                    {primary
                      ? l(
                          'Quadrants 5–8 each contain two incisors, one canine and two molars. There are no primary premolars.',
                          'Kwadranten 5–8 bevatten elk twee snijtanden, één hoektand en twee molaren. Het melkgebit heeft geen premolaren.',
                        )
                      : l(
                          'In quadrants 1–4, positions 1 and 2 are incisors, 3 is the canine, 4 and 5 are premolars, and 6–8 are molars.',
                          'In kwadranten 1–4 zijn 1 en 2 de snijtanden, 3 de hoektand, 4 en 5 de premolaren en 6–8 de molaren.',
                        )}
                  </p>
                </>
              ) : (
                <>
                  <small>
                    {modes[mode]} · {index + 1} / {deck.length}
                  </small>
                  <h1>{mode === 1 ? 'FDI ' + task.id : describe(task.id)}</h1>
                  <p>
                    {mode === 1
                      ? l(
                          'Select this tooth from the chart. The patient faces you.',
                          'Kies dit element op de kaart. De patiënt kijkt je aan.',
                        )
                      : l(
                          'Select the tooth, then mark the requested surfaces.',
                          'Kies het element en markeer de gevraagde vlakken.',
                        )}
                  </p>
                  {mode === 2 && (
                    <h3>
                      {[...task.surfaces]
                        .map((k) =>
                          k === 'L'
                            ? tooth(task.id).upper
                              ? l('Palatal', 'Palatinaal')
                              : l('Lingual', 'Linguaal')
                            : surfaces[k],
                        )
                        .join(' + ')}
                    </h3>
                  )}
                </>
              )}
              {(mode === 0 || mode === 2) && !!id && (
                <>
                  {posterior ? (
                    <>
                      <div className="surfaceControls">
                        <div className="surfaceMap">
                          {[
                            upper ? 'B' : 'L',
                            right ? 'D' : 'M',
                            'O',
                            right ? 'M' : 'D',
                            upper ? 'L' : 'B',
                          ].map((k) => (
                            <button
                              key={k}
                              aria-label={surfaces[k]}
                              aria-pressed={(checked ? task.surfaces : marks).includes(k)}
                              disabled={checked}
                              onClick={() =>
                                mark(marks.includes(k) ? marks.replace(k, '') : marks + k)
                              }
                            >
                              {keyName(k)}
                            </button>
                          ))}
                        </div>
                        <div>
                          <b>
                            {checked
                              ? code(task.surfaces)
                              : code(marks) || l('Tooth surfaces', 'Tandvlakken')}
                          </b>
                          <p>
                            {pretty(checked ? task.surfaces : marks) ||
                              l(
                                'Tap a surface to mark it.',
                                'Tik een vlak aan om het te markeren.',
                              )}
                          </p>
                        </div>
                      </div>
                      {!mode && (
                        <p>
                          {l(
                            'M points along the arch toward the midline, D away from it. O is the chewing surface and B faces the cheek.',
                            'M ligt langs de tandboog richting de middellijn en D ervan af. O is het kauwvlak en B ligt aan de wangzijde.',
                          )}{' '}
                          {upper
                            ? l('P faces the palate.', 'P ligt aan de gehemeltezijde.')
                            : l('L faces the tongue.', 'L ligt aan de tongzijde.')}
                        </p>
                      )}
                    </>
                  ) : (
                    <p>
                      {l(
                        'Anterior teeth have an incisal edge instead of an occlusal surface. Select a posterior tooth to chart its surfaces.',
                        'Frontelementen hebben een incisale rand in plaats van een kauwvlak. Kies een premolaar of molaar om vlakken te registreren.',
                      )}
                    </p>
                  )}
                </>
              )}
              {checked && (
                <div role="status" className="answerNote">
                  <b>
                    {correct ? l('Correct', 'Goed') : l('Check your selection', 'Bekijk je keuze')}
                  </b>
                  {!correct && (
                    <p>
                      {l('Your choice', 'Jouw keuze')} · {selected}{' '}
                      {marks.replace('L', tooth(selected).upper ? 'P' : 'L')} · {describe(selected)}
                    </p>
                  )}
                  <p>
                    FDI {task.id} {code(task.surfaces)} · {describe(task.id)}. {explain(task.id)}
                  </p>
                </div>
              )}
              <div className="labButtons">
                {!mode ? (
                  <Button onPress={() => reset(1)}>
                    {l('Test yourself', 'Test jezelf')}
                    <ArrowRight size={16} />
                  </Button>
                ) : checked ? (
                  <Button
                    onPress={() => {
                      if (index + 1 === deck.length)
                        setElapsed(Math.min(480, Math.floor((Date.now() - start) / 60000)))
                      move(index + 1)
                      pick(0)
                      check(false)
                      mark('')
                    }}
                  >
                    {l('Continue', 'Verder')}
                    <ArrowRight size={16} />
                  </Button>
                ) : (
                  <Button
                    isDisabled={!selected || (mode === 2 && (!posterior || !marks))}
                    onPress={() => {
                      if (!grade(task, selected, marks)) miss([...errors, task])
                      check(true)
                    }}
                  >
                    {l('Check answer', 'Controleer antwoord')}
                  </Button>
                )}
                {mode !== 0 && (
                  <Button variant="ghost" onPress={() => reset(mode)}>
                    {l('Restart', 'Opnieuw')}
                  </Button>
                )}
              </div>
            </>
          )}
          <details>
            <summary>{l('Sources and model limits', 'Bronnen en beperkingen')}</summary>
            <p>
              {l(
                'Schematic training model. Shapes and proportions are illustrative. No clinical validation.',
                'Schematisch oefenmodel. Vormen en verhoudingen zijn illustratief. Niet klinisch gevalideerd.',
              )}
            </p>
            <a
              href="https://www.ada.org/-/media/project/ada-organization/ada/ada-org/files/publications/cdt/universal_tooth_designation_system_valueset_2.pdf"
              target="_blank"
              rel="noreferrer"
            >
              ADA · ISO 3950
            </a>{' '}
            ·{' '}
            <a
              href="https://www.dentalcare.com/en-us/ce-courses/ce500/surfaces-of-the-teeth"
              target="_blank"
              rel="noreferrer"
            >
              Dentalcare · CE 500
            </a>
          </details>
        </div>
      </div>
    </section>
  )
}
