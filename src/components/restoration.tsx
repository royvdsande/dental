'use client'
import { useEffect, useRef, useState } from 'react'
import { useLocale } from 'next-intl'
import { motion } from 'motion/react'
import { Button } from '@heroui/react'
import {
  PanelRight,
  ArrowLeft,
  Orbit,
  Drill,
  Layers,
  Brush,
  Undo2,
  Scan,
  RotateCcw,
} from 'lucide-react'
import { TrainingMolar, columns, N, type Tool } from '@/lib/molar'
import { createView } from './molar-view'
import './lab.css'
import './restoration.css'

function Slice({ row, model }: { row: number; model: TrainingMolar }) {
  const line = (f: (i: number) => number) =>
    Array.from({ length: N }, (_, x) => x * 3 + ',' + (79 - 100 * f(row * N + x))).join(' ')
  const area = (path: string) => '0,177 ' + path + ' 384,177'
  return (
    <svg viewBox="0 0 384 177" aria-hidden className="slice">
      <polygon points={area(line((i) => model.height(i)))} fill="#78c9e5" />
      <polygon points={area(line((i) => columns[i].surface - model.cut[i]))} fill="#fbf8eb" />
      <polygon
        points={area(line((i) => columns[i].surface - Math.max(model.cut[i], 0.19)))}
        fill="#e2bb80"
      />
      <polygon points={area(line((i) => columns[i].pulp))} fill="#ce6273" />
      {Array.from({ length: N }, (_, x) => {
        const i = row * N + x,
          c = columns[i],
          depth = model.cut[i]
        if (!c.target || depth >= c.target) return null
        return (
          <rect
            key={i}
            x={x * 3 - 1.6}
            width="3.3"
            y={79 - 100 * (c.surface - depth)}
            height={100 * (c.target - depth)}
            fill="#ac582c"
          />
        )
      })}
      <polyline
        points={line((i) => columns[i].surface)}
        fill="none"
        stroke="#647889"
        strokeWidth="1.3"
        strokeDasharray="4 3"
      />
    </svg>
  )
}

export default function Restoration({
  close,
  record,
}: {
  close: () => void
  record: (n: number) => void
}) {
  const nl = useLocale() === 'nl',
    l = (en: string, n: string) => (nl ? n : en)
  const [expanded, setExpanded] = useState(() => window.matchMedia('(min-width: 861px)').matches)
  const [model] = useState(() => new TrainingMolar())
  const [stats, report] = useState(() => model.stats()),
    [tool, choose] = useState<Tool>('orbit'),
    [radius, scale] = useState(0.14),
    [guide, toggle] = useState(true),
    [row, slice] = useState(64),
    [error, fail] = useState(false),
    [review, finish] = useState(false),
    [elapsed, setElapsed] = useState(0)
  const canvas = useRef<HTMLCanvasElement>(null),
    view = useRef<ReturnType<typeof createView> | null>(null)
  const [start] = useState(() => Date.now())
  useEffect(() => {
    const el = canvas.current!
    const lost = () => fail(true)
    el.addEventListener('webglcontextlost', lost)
    try {
      view.current = createView(el, model, (i) => {
        report(model.stats())
        slice(Math.floor(i / N))
      })
    } catch {
      queueMicrotask(lost)
    }
    return () => {
      el.removeEventListener('webglcontextlost', lost)
      view.current?.dispose()
      view.current = null
    }
  }, [model])
  useEffect(() => {
    view.current?.configure(tool, radius, guide)
  }, [tool, radius, guide])
  const tools = [
    ['orbit', Orbit, l('Rotate', 'Draaien')],
    ['cut', Drill, l('Prepare', 'Prepareren')],
    ['fill', Layers, l('Restore', 'Vullen')],
    ['polish', Brush, l('Finish', 'Afwerken')],
  ] as const
  const feedback = stats.exposed
    ? l(
        'The model pulp is exposed. Undo the last cuts or restart.',
        'De modelpulpa is geopend. Maak de laatste stappen ongedaan of begin opnieuw.',
      )
    : stats.margin < 90
      ? l(
          'Inspect the brown border. Preserve the surrounding cusps.',
          'Bekijk de bruine rand. Behoud de omliggende knobbels.',
        )
      : stats.target < 90
        ? l(
            'Check the remaining brown target in section.',
            'Controleer de resterende bruine doelzone in doorsnede.',
          )
        : stats.high
          ? l(
              'Purple marks excess material. Refine the contour.',
              'Paars markeert een overschot. Werk de contour bij.',
            )
          : stats.restored < 80
            ? l(
                'Build the restoration toward the dotted outline.',
                'Bouw de restauratie op tot aan de stippellijn.',
              )
            : l(
                'Review the contour and any unnecessary removal.',
                'Controleer de contour en eventueel onnodig weefselverlies.',
              )
  function change(reset: boolean) {
    if (reset) {
      model.reset()
      slice(64)
      choose('orbit')
      view.current?.view()
    } else model.undo()
    view.current?.refresh()
    report(model.stats())
    finish(false)
  }
  return (
    <section className="restoration" data-details={expanded}>
      <div className="labNav">
        <Button size="sm" variant="ghost" onPress={close}>
          <ArrowLeft size={15} />
          {l('Learn', 'Leren')}
        </Button>
        <strong>{l('Restorative dentistry', 'Restauratieve tandheelkunde')} · 3D</strong>
        <div className="simViews" role="group" aria-label={l('View', 'Weergave')}>
          <button onClick={() => view.current?.view(true)}>
            <Scan size={15} />
            {l('Top', 'Boven')}
          </button>
          <button
            onClick={() => {
              choose('orbit')
              view.current?.view(false)
            }}
          >
            3D
          </button>
        </div>
        <div className="simHistory" role="group" aria-label={l('History', 'Geschiedenis')}>
          <button
            title={l('Undo', 'Ongedaan maken')}
            aria-label={l('Undo', 'Ongedaan maken')}
            disabled={!model.history.length}
            onClick={() => change(false)}
          >
            <Undo2 size={16} />
          </button>
          <button
            aria-label={l('Reset', 'Opnieuw')}
            title={l('Reset', 'Opnieuw')}
            onClick={() => change(true)}
          >
            <RotateCcw size={16} />
          </button>
        </div>
        <button
          className="panelSwitch"
          aria-label={l('Details', 'Details')}
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          <PanelRight size={17} />
          <span>Details</span>
        </button>
      </div>
      <div className="simLayout">
        <div>
          <div className="simStage">
            <canvas ref={canvas} aria-label={l('Interactive 3D molar', 'Interactieve 3D-kies')} />
            {error && (
              <p role="alert">
                {l(
                  'WebGL 2 unavailable. Enable graphics acceleration or try another browser.',
                  'WebGL 2 is niet beschikbaar. Schakel grafische versnelling in of gebruik een andere browser.',
                )}
              </p>
            )}
            <div className="simTool" role="group" aria-label={l('Tools', 'Gereedschap')}>
              {tools.map(([k, Icon, name]) => (
                <button
                  key={k}
                  aria-pressed={tool === k}
                  onClick={() => {
                    choose(k)
                    finish(false)
                    if (k !== 'orbit' && tool === 'orbit') view.current?.view(true)
                  }}
                >
                  {tool === k && (
                    <motion.i
                      layoutId="activeTool"
                      transition={{ type: 'spring', stiffness: 440, damping: 38 }}
                    />
                  )}
                  <Icon size={17} />
                  <span>{name}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="simHint" key={tool}>
            {tool === 'orbit' ? (
              <span>
                {l(
                  'Drag to rotate. Scroll or pinch to zoom.',
                  'Sleep om te draaien. Scroll of knijp om te zoomen.',
                )}
              </span>
            ) : (
              <>
                <label>
                  {l('Tool size', 'Grootte')}
                  <input
                    type="range"
                    min=".05"
                    max=".22"
                    step=".01"
                    value={radius}
                    onChange={(e) => scale(Number(e.target.value))}
                  />
                </label>
                <span>
                  {l('Tap or drag across the chewing surface.', 'Tik of sleep op het kauwvlak.')}
                </span>
              </>
            )}
          </div>
        </div>
        <div className="simGuide" inert={!expanded}>
          <small>{l('Training case · Permanent molar', 'Oefencasus · Blijvende molaar')}</small>
          <h1>{l('Occlusal restoration', 'Occlusale restauratie')}</h1>
          <p>
            {l(
              'Preserve the cusps. Remove the marked training volume, then rebuild the original contour. The brown zone is a virtual target, not a clinical colour criterion.',
              'Behoud de knobbels. Verwijder het gemarkeerde oefenvolume en herstel de oorspronkelijke contour. Bruin is een virtueel doelgebied, geen klinisch kleurcriterium.',
            )}
          </p>
          <div className="simStats">
            {[
              [l('Target cleared', 'Doelzone vrij'), stats.target + '%'],
              [l('Margin cleared', 'Rand vrij'), stats.margin + '%'],
              [l('Contour restored', 'Contour hersteld'), stats.restored + '%'],
            ].map(([label, value]) => (
              <div key={label}>
                {label}
                <strong>{value}</strong>
              </div>
            ))}
          </div>
          <h3>{l('Live section', 'Live doorsnede')}</h3>
          <Slice model={model} row={row} />
          <input
            type="range"
            aria-label={l('Section position', 'Positie doorsnede')}
            min="0"
            max="128"
            value={row}
            onChange={(e) => slice(Number(e.target.value))}
          />
          <p className="sectionCaption">
            {l(
              'Dashes show the original surface. Pink represents the pulp. Move the slider to inspect adjacent slices.',
              'De stippellijn toont de oorspronkelijke contour. Roze is de pulpa. Verschuif de doorsnede om ernaast te kijken.',
            )}
          </p>
          <p role="status">{feedback}</p>
          <div className="labButtons">
            <Button
              onPress={() => {
                choose('orbit')
                setElapsed(Math.min(480, Math.floor((Date.now() - start) / 60000)))
                finish(true)
                requestAnimationFrame(() =>
                  document
                    .querySelector('.simGuide .answerNote')
                    ?.scrollIntoView({ block: 'nearest' }),
                )
              }}
            >
              {l('Review work', 'Werk beoordelen')}
            </Button>
          </div>
          {review && (
            <div className="answerNote">
              <b>{l('Model feedback', 'Modelfeedback')}</b>
              <p>
                {l('Pulp exposure', 'Pulpa geopend')} ·{' '}
                {stats.exposed ? l('Yes', 'Ja') : l('No', 'Nee')}
              </p>
              <p>
                {l('Points beyond target tolerance', 'Meetpunten buiten de doeltolerantie')} ·{' '}
                {stats.loss}
              </p>
              <p>
                {l('High spots', 'Te hoge meetpunten')} · {stats.high}
              </p>
              <Button variant="secondary" isDisabled={!elapsed} onPress={() => record(elapsed)}>
                {elapsed
                  ? l('Review study time', 'Studietijd controleren')
                  : l('Less than a minute', 'Minder dan een minuut')}
              </Button>
            </div>
          )}
          <label>
            <input type="checkbox" checked={guide} onChange={() => toggle(!guide)} />
            {l('Colour guide', 'Kleurhulp')}
          </label>
          {guide && (
            <div className="simLegend">
              {[
                ['#a6562b', l('Target', 'Doelzone')],
                ['#54ac9b', l('Prepared', 'Geprepareerd')],
                ['#de7169', l('Excess cut', 'Te ver')],
                ['#78c9e5', l('Restoration', 'Restauratie')],
                ['#8069dd', l('Excess fill', 'Overschot')],
              ].map(([color, label]) => (
                <span key={color}>
                  <i style={{ background: color }} />
                  {label}
                </span>
              ))}
            </div>
          )}
          <details className="simLesson">
            <summary>{l('Why preserve dentine?', 'Waarom dentine sparen?')}</summary>
            <p>
              {l(
                'Consider a permanent tooth with deep caries and no symptoms or signs of irreversible pulpitis in this fictional case. The aim is to preserve pulp vitality. Selective removal can leave soft dentine close to the pulp while creating a firm seal on hard peripheral tissue. Removing all softened dentine can increase exposure risk.',
                'In deze fictieve casus heeft een blijvend element diepe cariës zonder klachten of tekenen van irreversibele pulpitis. Het doel is behoud van de vitaliteit. Bij selectieve verwijdering kan zacht dentine dicht bij de pulpa achterblijven. Hard weefsel aan de periferie ondersteunt de randafsluiting. Al het zachte dentine verwijderen kan de kans op pulpa-expositie vergroten.',
              )}
            </p>
            <p>
              {l(
                'This synthetic model represents a surface from above. It cannot assess tissue hardness, undercuts, bonding, occlusion or instrument force. Its thresholds are game rules, not clinical targets. No clinical validation.',
                'Dit synthetische model benadert het oppervlak vanuit bovenaanzicht. Het beoordeelt geen hardheid, ondersnijdingen, hechting, occlusie of instrumentkracht. De drempels zijn oefenregels, geen klinische normen. Niet klinisch gevalideerd.',
              )}{' '}
              <a href="https://doi.org/10.1007/s00784-025-06727-1" target="_blank" rel="noreferrer">
                EFCD · ESE · ORCA / S3
              </a>
            </p>
          </details>
        </div>
      </div>
    </section>
  )
}
