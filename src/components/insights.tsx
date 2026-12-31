'use client'
import { useLocale, useTranslations } from 'next-intl'
import { useState } from 'react'
import {
  Trash2,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Download,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react'
import { Card } from '@heroui/react'
import { motion } from 'motion/react'
import { subjects, type Profile, type Session } from '@/lib/schema'

type Day = { date: Date; rows: Session[]; minutes: number }
// These illustrative records are never persisted or combined with a user's sessions.
function exampleDays(now: Date): Session[] {
  const recent = [
    12, 39, 45, 19, 30, 34, 22, 44, 55, 26, 38, 21, 32, 49, 12, 23, 35, 0, 33, 24, 0, 21, 45, 37,
    22, 26, 19, 31,
  ]
  return Array.from({ length: 60 }, (_, i) => {
    const minutes = recent[i % recent.length]
    const count = minutes > 38 ? 3 : minutes > 24 ? 2 : minutes ? 1 : 0
    return Array.from({ length: count }, (_, j) => {
      const when = new Date(now)
      when.setDate(now.getDate() - i)
      when.setMinutes(Math.max(0, when.getMinutes() - j * 5))
      return {
        id: 'sample-' + i + '-' + j,
        subject: subjects[(i + j) % subjects.length],
        minutes: Math.floor(minutes / count) + (j < minutes % count ? 1 : 0),
        created_at: when.toISOString(),
      }
    })
  }).flat()
}
function group(source: Session[], now: Date, n: number): Day[] {
  return Array.from({ length: n * 2 }, (_, i) => {
    const date = new Date(now)
    date.setDate(now.getDate() + i - n * 2 + 1)
    const rows = source.filter((s) => new Date(s.created_at).toDateString() === date.toDateString())
    return { date, rows, minutes: rows.reduce((sum, r) => sum + r.minutes, 0) }
  })
}
function Plot({ days, previous }: { days: Day[]; previous?: Day[] }) {
  const t = useTranslations(),
    lang = useLocale()
  const [hover, mark] = useState<number>()
  const bars = !previous
  const values = days.map((d) => (bars ? d.minutes : d.rows.length))
  const earlier = (previous || []).map((d) => d.rows.length)
  const maximum = Math.max(...values, ...earlier, bars ? 30 : 4)
  const step = bars ? Math.ceil(maximum / 20) * 5 : Math.ceil(maximum / 4),
    scale = step * 4
  const line = (v: number[]) =>
    v.map((n, i) => [((i + 0.5) * 100) / v.length, 100 - (n * 100) / scale].join(',')).join(' ')
  return (
    <div className="plot" onMouseLeave={() => mark(undefined)}>
      {[4, 3, 2, 1, 0].map((v) => (
        <div className="gridLine" key={v} style={{ bottom: v * 25 + '%' }}>
          <span>{step * v}</span>
        </div>
      ))}
      {!bars && (
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none">
          <polyline
            vectorEffect="non-scaling-stroke"
            points={line(earlier)}
            stroke="var(--mutedPlot)"
          />
          <polyline vectorEffect="non-scaling-stroke" points={line(values)} stroke="var(--plot)" />
        </svg>
      )}
      {days.map(({ date }, i) => {
        const tip =
          date.toLocaleDateString(lang, { day: 'numeric', month: 'short' }) +
          ' · ' +
          (bars
            ? t('minute', { n: values[i] })
            : t('sessions') + ' ' + values[i] + ' / ' + earlier[i])
        return (
          <button
            key={i}
            aria-label={tip}
            onFocus={() => mark(i)}
            onBlur={() => mark(undefined)}
            onMouseEnter={() => mark(i)}
            onClick={() => mark(i)}
          >
            {bars && (
              <i style={{ height: Math.max(values[i] ? 2 : 0, (values[i] * 100) / scale) + '%' }} />
            )}
            {(days.length < 16 || i % 3 === 0) && (
              <span>{date.toLocaleDateString(lang, { day: '2-digit' })}</span>
            )}
            {hover === i && (
              <b
                className="tip"
                style={{
                  left: i < 3 ? '0' : undefined,
                  right: i > days.length - 4 ? '0' : undefined,
                }}
              >
                {tip}
              </b>
            )}
          </button>
        )
      })}
    </div>
  )
}
export function Insights({
  now,
  profile,
  sessions,
  guest,
  sample,
  onSample,
  edit,
  log,
  remove,
  view,
  selectView,
}: {
  now: Date
  profile: Profile
  sessions: Session[]
  guest: boolean
  sample: boolean
  onSample: () => void
  edit: () => void
  log: (subject: string) => void
  remove: (id: string) => void
  view: string
  selectView: (k: string) => void
}) {
  const t = useTranslations(),
    lang = useLocale()
  const [period, periodSet] = useState(14)
  const groups = group(guest && sample ? exampleDays(now) : sessions, now, period)
  const days = groups.slice(period),
    prior = groups.slice(0, period)
  const rows = days
    .flatMap((d) => d.rows)
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
  const metrics = (set: Day[]) => [
    set.reduce((n, d) => n + d.minutes, 0),
    set.reduce((n, d) => n + d.rows.length, 0),
    set.filter((d) => d.minutes).length,
  ]
  const current = metrics(days),
    prev = metrics(prior)
  const [total, count, active] = current,
    today = days[period - 1].minutes
  const duration = (n: number) =>
    n < 60 ? t('minute', { n }) : t('hoursFmt', { h: Math.floor(n / 60), m: n % 60 })
  function download() {
    const data = [
      [t('date'), t('subject'), t('minutesShort')],
      ...rows.map((r) => [r.created_at, t(r.subject), r.minutes]),
    ]
      .map((r) => r.join(','))
      .join('\n')
    const url = URL.createObjectURL(new Blob([data], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.download = 'DentalBoost-' + (sample ? 'sample-' : '') + period + 'd.csv'
    a.href = url
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const sessionList = (
    <Card className="panel">
      <div className="panelTitle">
        <h3>{t('history')}</h3>
        {view !== 'sessions' && (
          <button onClick={() => selectView('sessions')}>
            <ChevronRight size={16} aria-label={t('details')} />
          </button>
        )}
      </div>
      {!rows.length && <p>{t('empty')}</p>}
      {rows.slice(0, view === 'sessions' ? rows.length : 3).map((s) => (
        <div className="session" key={s.id}>
          <i className={'orb color' + subjects.indexOf(s.subject)} />
          <div>
            {t(s.subject)}
            <small>
              {new Date(s.created_at).toLocaleString(lang, {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </small>
          </div>
          <b>{t('minute', { n: s.minutes })}</b>
          {!sample && (
            <button aria-label={t('remove')} onClick={() => remove(s.id)}>
              <Trash2 size={15} />
            </button>
          )}
        </div>
      ))}
    </Card>
  )
  const subjectsList = (
    <Card className="panel">
      <div className="panelTitle">
        <h3>{t(view === 'bySubject' ? 'all' : 'subjects')}</h3>
        <button onClick={edit}>{t('edit')}</button>
      </div>
      {(view === 'bySubject' || sample ? subjects : profile.interests)
        .slice(0, view === 'bySubject' ? 6 : 4)
        .map((k) => {
          const minutes = rows.filter((s) => s.subject === k).reduce((sum, r) => sum + r.minutes, 0)
          return (
            <button key={k} className="subjectRow" onClick={() => log(k)}>
              <i className={'orb color' + subjects.indexOf(k)} />
              {t(k)}
              <span>{duration(minutes)}</span>
              <ChevronRight size={14} />
            </button>
          )
        })}
    </Card>
  )
  return (
    <>
      <div className="filters">
        <div className="segments">
          {['overview', 'bySubject', 'sessions'].map((k) => (
            <button key={k} aria-pressed={k === view} onClick={() => selectView(k)}>
              {k === view && (
                <motion.i
                  layoutId="segment"
                  transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                />
              )}
              <span>{t(k)}</span>
            </button>
          ))}
        </div>
        <div className="actions">
          {guest && (
            <label className="exampleSwitch" title={t('sampleInfo')}>
              <input type="checkbox" checked={sample} onChange={onSample} />
              {t('sampleLabel')}
            </label>
          )}
          <label className="period">
            <CalendarDays size={15} />
            {t('range', { n: period })}
            <ChevronDown size={14} />
            <select
              aria-label={t('period')}
              value={period}
              onChange={(e) => periodSet(Number(e.target.value))}
            >
              {[7, 14, 30].map((n) => (
                <option key={n} value={n}>
                  {t('range', { n })}
                </option>
              ))}
            </select>
          </label>
          <button className="download" onClick={download} aria-label={t('download')}>
            <Download size={15} />
            <span>{t('download')}</span>
          </button>
        </div>
      </div>
      <div className="metrics">
        {['time', 'sessions', 'activeDays'].map((k, i) => {
          const delta = prev[i] ? Math.round((100 * (current[i] - prev[i])) / prev[i]) : 0
          return (
            <Card key={k} className="panel metric">
              <div>{t(k)}</div>
              <strong>
                {i === 0 ? duration(total) : i === 1 ? count : active}
                {!!delta && (
                  <small
                    title={t('previous') + ' · ' + prev[i]}
                    className={delta > 0 ? 'up' : 'down'}
                  >
                    {delta > 0 ? <ArrowUpRight /> : <ArrowDownRight />}
                    {Math.abs(delta)}%
                  </small>
                )}
              </strong>
            </Card>
          )
        })}
        <Card className="panel metric">
          <div>{t('daily')}</div>
          <strong>
            {today} <span>/ {profile.minutes} min</span>
          </strong>
          <progress
            value={Math.min(today, profile.minutes)}
            max={profile.minutes}
            aria-label={t('daily')}
          />
        </Card>
      </div>
      {view === 'overview' && (
        <div className="dashGrid">
          <Card className="panel graph">
            <div className="panelTitle">
              <h3>{t('dailyTime')}</h3>
              <span>{t('minutesShort')}</span>
            </div>
            <div className="graphValues">
              {[t('average'), t('best'), t('completed')].map((k, i) => (
                <div key={k}>
                  <b>
                    {
                      [
                        duration(Math.round(total / period)),
                        duration(Math.max(0, ...rows.map((r) => r.minutes))),
                        days.filter((d) => d.minutes >= profile.minutes).length,
                      ][i]
                    }
                  </b>
                  <small>{k}</small>
                </div>
              ))}
            </div>
            <Plot days={days} />
          </Card>
          <Card className="panel graph">
            <div className="panelTitle">
              <h3>{t('sessionCount')}</h3>
              <div className="legend">
                <i />
                {t('current')}
                <i />
                {t('previous')}
              </div>
            </div>
            <div className="graphValues">
              <div>
                <b>{count}</b>
                <small>{t('range', { n: period })}</small>
              </div>
            </div>
            <Plot days={days} previous={prior} />
          </Card>
        </div>
      )}
      <div className={view === 'overview' ? 'dashGrid lower' : 'dashGrid lower ' + view}>
        {view !== 'sessions' && subjectsList}
        {view !== 'bySubject' && sessionList}
      </div>
      <div className="statusLine">
        {sample
          ? t('sampleInfo')
          : today >= profile.minutes
            ? t('goalDone')
            : t('left', { n: profile.minutes - today })}
      </div>
    </>
  )
}
