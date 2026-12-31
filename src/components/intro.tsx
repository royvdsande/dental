'use client'
import { useLocale, useTranslations } from 'next-intl'
import {
  ArrowRight,
  LayoutGrid,
  Dna,
  ScanLine,
  Activity,
  Stethoscope,
  Microscope,
  Orbit,
} from 'lucide-react'
import Link from 'next/link'

function Tooth() {
  return (
    <svg className="sticker tooth" aria-hidden viewBox="0 0 56 56">
      <defs>
        <linearGradient id="tooth-shine" x2="0" y2="1">
          <stop stopColor="#6bc8ff" />
          <stop offset="1" stopColor="#0878ff" />
        </linearGradient>
      </defs>
      <path
        fill="url(#tooth-shine)"
        stroke="white"
        strokeWidth="3.4"
        d="M27 8C16 2 6 6 6 18c0 7 3 10 5 17 2 8 4 16 9 16 6 0 3-17 8-17s2 17 8 17c5 0 7-10 9-17 2-6 5-10 5-17C50 6 39 2 30 8l-1.6.7Z"
      />
      <path fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" d="M14 18q0-5 5-5" />
    </svg>
  )
}
function Calendar() {
  return (
    <svg aria-hidden className="sticker calendar" viewBox="0 0 56 56">
      <defs>
        <linearGradient id="calendar-shine" x2="0" y2="1">
          <stop stopColor="#66e6a1" />
          <stop offset="1" stopColor="#1fbd60" />
        </linearGradient>
      </defs>
      <rect
        x="5.5"
        y="9"
        width="45"
        height="40"
        rx="8"
        fill="url(#calendar-shine)"
        stroke="#fff"
        strokeWidth="3.4"
      />
      <path d="M7 22h42M17 5v10M39 5v10" stroke="white" strokeWidth="3.4" strokeLinecap="round" />
    </svg>
  )
}
export function Intro({ signed }: { signed: boolean }) {
  const t = useTranslations(),
    lang = useLocale()
  const icons = [ScanLine, Dna, Activity, Stethoscope, Microscope, Orbit]
  return (
    <section className="intro">
      <h1>
        {t.rich('line1', { tooth: () => <Tooth /> })}
        <br />
        <strong>{t.rich('line2', { calendar: () => <Calendar /> })}</strong>
      </h1>
      <p>{t('summary')}</p>
      <div className="introButtons">
        <Link className="btn primary" href={'/' + lang + (signed ? '/dashboard' : '/register')}>
          {t(signed ? 'dashboard' : 'startFree')}
        </Link>
        <Link className="btn quiet" href={'/' + lang + '/preview'}>
          <LayoutGrid size={16} />
          {t('demo')}
        </Link>
      </div>
      <a href="#features" className="more">
        {t('explore')}
        <ArrowRight size={15} />
      </a>
      <div className="disciplines">
        <p>{t('focus')}</p>
        <div>
          {['shortAnatomy', 'biology', 'endo', 'perio', 'restorativeShort', 'ortho'].map((k, i) => {
            const Icon = icons[i]
            return (
              <span key={k}>
                <Icon size={28} />
                {t(k)}
              </span>
            )
          })}
        </div>
      </div>
    </section>
  )
}
