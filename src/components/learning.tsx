'use client'
import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { Perio } from './perio'
import { DentalLab } from './dental-lab'
import { useTranslations } from 'next-intl'
import { Button, Card } from '@heroui/react'
import { motion, useReducedMotion } from 'motion/react'
import Image from 'next/image'
import { Check, Play, Timer, ChevronRight, Pause, Plus, Clock3 } from 'lucide-react'
import { subjects, type Profile } from '@/lib/schema'

const Restoration = dynamic(() => import('./restoration'), {
  ssr: false,
  loading: () => <div role="status">3D…</div>,
})
export function Learning({
  exercise,
  profile,
  today,
  now,
  edit,
  log,
  focus,
  record,
}: {
  exercise: string
  profile: Profile
  today: number
  now: Date
  edit: () => void
  log: (subject: string) => void
  focus: (key: string) => void
  record: (minutes: number, subject?: string) => void
}) {
  const t = useTranslations(),
    reduce = useReducedMotion()
  const [chosen, select] = useState(profile.interests[0])
  function launch(key: string) {
    location.hash = key
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  const close = () => launch('')
  if (exercise === 'restoration')
    return <Restoration close={close} record={(n) => record(n, 'restorative')} />
  if (exercise === 'perio') return <Perio close={close} />
  const lab = ['atlas', 'fdi', 'surfaces'].indexOf(exercise)
  if (lab >= 0) return <DentalLab key={lab} initialMode={lab} close={close} record={record} />
  const left = Math.max(0, profile.minutes - today)
  const artwork =
    chosen === 'anatomy' || chosen === 'endo' || chosen === 'biology' ? 'molar' : 'instruments'
  return (
    <>
      <div className="learnHeading">
        <h1>
          {t(now.getHours() < 12 ? 'morning' : now.getHours() < 18 ? 'afternoon' : 'evening', {
            name: profile.name,
          })}
        </h1>
        <button className="goalSummary" onClick={() => log(chosen)} aria-label={t('log')}>
          <svg viewBox="0 0 36 36" aria-hidden>
            <circle cx="18" cy="18" r="15" />
            <circle
              cx="18"
              cy="18"
              r="15"
              pathLength="100"
              strokeDasharray={Math.min(100, (today / profile.minutes) * 100) + ' 100'}
            />
          </svg>
          <span>
            {t('daily')} · {today}/{profile.minutes} min
            <small>{left ? t('left', { n: left }) : t('goalDone')}</small>
          </span>
          <Plus size={16} />
        </button>
      </div>
      <Card className={'lessonCover tone' + subjects.indexOf(chosen)}>
        <div className="lessonText">
          <span>
            <Clock3 size={15} />
            {t('selfStudy')} · {t('minute', { n: left || profile.minutes })}
          </span>
          <motion.h2
            key={chosen}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {t(chosen)}
          </motion.h2>
          <div className="labButtons" style={{ marginTop: 'auto' }}>
            <Button
              onPress={() =>
                chosen === 'restorative'
                  ? launch('restoration')
                  : chosen === 'perio'
                    ? launch('perio')
                    : launch('atlas')
              }
            >
              {t(
                chosen === 'restorative'
                  ? 'restorationLab'
                  : chosen === 'perio'
                    ? 'perioLab'
                    : 'dentalLab',
              )}
            </Button>
            <Button variant="secondary" onPress={() => focus(chosen)}>
              <Play size={14} fill="currentColor" />
              {t('startStudy')}
            </Button>
          </div>
        </div>
        <div aria-hidden className="coverArt">
          <motion.div
            key={artwork}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38 }}
          >
            <Image
              className={artwork}
              src={'/' + artwork + '.webp'}
              width={230}
              height={290}
              unoptimized
              alt=""
              priority
            />
          </motion.div>
        </div>
      </Card>
      <div className="sectionHeading">
        <h2>{t('practiceLab')}</h2>
      </div>
      <div className="subjectChoices practiceChoices">
        <button onClick={() => launch('restoration')}>
          <i className="orb color2" />
          {t('restorationLab')}
          <ChevronRight size={16} />
        </button>
        <button onClick={() => launch('fdi')}>
          <i className="orb color0" />
          {t('numberLab')}
          <ChevronRight size={16} />
        </button>
        <button onClick={() => launch('surfaces')}>
          <i className="orb color1" />
          {t('surfaceLab')}
          <ChevronRight size={16} />
        </button>
        <button onClick={() => launch('perio')}>
          <i className="orb color4" />
          {t('perioLab')}
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="sectionHeading">
        <h2>{t('bySubject')}</h2>
        <button onClick={edit}>
          {t('edit')}
          <ChevronRight size={14} />
        </button>
      </div>
      <div className="subjectChoices">
        {[...profile.interests, ...subjects.filter((k) => !profile.interests.includes(k))].map(
          (k) => (
            <button key={k} aria-pressed={k === chosen} onClick={() => select(k)}>
              <i className={'orb color' + subjects.indexOf(k)} />
              <span>{t(k)}</span>
              {k === chosen ? <Check size={16} /> : <ChevronRight size={16} />}
            </button>
          ),
        )}
      </div>
      <div className="studyFoot">
        <p>{t('studyInfo')}</p>
        <Button variant="secondary" size="sm" onPress={() => log(chosen)}>
          <Plus size={15} />
          {t('manual')}
        </Button>
      </div>
    </>
  )
}

export function FocusTimer({
  minutes,
  finish,
  cancel,
}: {
  minutes: number
  finish: (elapsed: number) => void
  cancel: () => void
}) {
  const t = useTranslations()
  const [remaining, setRemaining] = useState(minutes * 60)
  const [end, setEnd] = useState<number | null>(() => Date.now() + minutes * 60000)
  useEffect(() => {
    if (!end) return
    const timer = setInterval(() => {
      const seconds = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      setRemaining(seconds)
      if (!seconds) {
        clearInterval(timer)
        setEnd(null)
      }
    }, 250)
    return () => clearInterval(timer)
  }, [end])
  const elapsed = Math.floor(minutes - remaining / 60)
  return (
    <div className="focusTimer">
      <p>{t('timerInfo')}</p>
      <strong role="timer">
        <Timer size={26} />
        {String(Math.floor(remaining / 60)).padStart(2, '0')}:
        {String(remaining % 60).padStart(2, '0')}
      </strong>
      {remaining > 0 && (
        <Button
          variant="secondary"
          onPress={() => setEnd(end ? null : Date.now() + remaining * 1000)}
        >
          {end ? <Pause /> : <Play />}
          {t(end ? 'pause' : 'resume')}
        </Button>
      )}
      {elapsed > 0 && (
        <Button onPress={() => finish(elapsed)}>{t('record', { n: elapsed })}</Button>
      )}
      <Button variant="ghost" onPress={cancel}>
        {t('cancel')}
      </Button>
    </div>
  )
}
