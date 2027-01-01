'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useLocale, useTranslations } from 'next-intl'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  Layers,
  Plus,
  Scan,
  ChartNoAxesColumn,
  Check,
  CalendarDays,
} from 'lucide-react'
import { Accordion, Modal, Button } from '@heroui/react'
import { useState } from 'react'
import { Brand, Header } from './nav'
import { Intro } from './intro'
const gallery = ['anatomyView', 'planner', 'dailyGoals', 'flash', 'activity', 'mirror']
const descriptions = [
  'anatomyMore',
  'plannerMore',
  'dailyMore',
  'cardsMore',
  'progressMore',
  'mirrorMore',
]
export function Samples({ index }: { index: number }) {
  const t = useTranslations(),
    lang = useLocale()
  if (index === 0)
    return (
      <div className="specimen">
        <Image src="/molar.webp" alt="" width={164} height={203} unoptimized priority />
        <span>{t('enamel')}</span>
        <span>{t('root')}</span>
      </div>
    )
  if (index === 1)
    return (
      <div className="paper subjects">
        <div>
          {t('subjects')}
          <Plus size={16} />
        </div>
        {['anatomy', 'restorative', 'endo'].map((k, i) => {
          const Icon = [Scan, Layers, BookOpen][i]
          return (
            <div key={k}>
              <i>
                <Icon size={16} />
              </i>
              {t(k)}
              <ChevronRight size={14} />
            </div>
          )
        })}
      </div>
    )
  if (index === 2)
    return (
      <div className="paper goalSample">
        <div className="goalDial">
          <svg viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="44" />
            <circle cx="50" cy="50" r="44" strokeDasharray="182 277" strokeLinecap="round" />
          </svg>
          <Check size={26} />
        </div>
        <div>
          <span>{t('daily')}</span>
          <strong>
            20 <em>/ 30 min</em>
          </strong>
        </div>
      </div>
    )
  if (index === 3)
    return (
      <div className="flashSample">
        <div className="paper">
          <div>
            <Layers size={13} /> {t('anatomy')}
            <span>01 / 12</span>
          </div>
          <Image src="/molar.webp" width={52} height={65} alt="" unoptimized />
          <b>{t('cardPrompt')}</b>
        </div>
      </div>
    )
  if (index === 4)
    return (
      <div className="paper chartSample">
        <div>
          <ChartNoAxesColumn size={15} />
          {t('time')}
          <span>{t('week')}</span>
        </div>
        <div className="bars">
          {[26, 46, 34, 69, 55, 89, 42].map((h, i) => (
            <div key={i}>
              <i style={{ height: h + '%' }} />
              {new Date(2026, 0, i + 5).toLocaleDateString(lang, { weekday: 'short' })}
            </div>
          ))}
        </div>
      </div>
    )
  return (
    <Image
      src="/instruments.webp"
      alt=""
      className="instruments"
      width={230}
      height={320}
      unoptimized
    />
  )
}
export function Landing({ signed }: { signed: boolean }) {
  const t = useTranslations(),
    lang = useLocale()
  const [detail, open] = useState(-1)
  const preview = (
    <Link
      href={
        '/' +
        lang +
        (signed ? '/dashboard' : '/preview') +
        (detail === 5 ? '#restoration' : detail === 0 ? '#atlas' : '')
      }
      className="inlineLink"
    >
      {t(signed ? 'dashboard' : 'demo')} <ArrowUpRight size={17} />
    </Link>
  )
  return (
    <div className="landing">
      <Header signed={signed} />
      <main className="wrap">
        <Intro signed={signed} />
        <section id="features">
          <div className="sectionLabel">{t('features')}</div>
          <div className="overview">
            <h2>
              {t('overview1')}
              <br />
              <strong>{t('overview2')}</strong>
            </h2>
            <div>
              <p>{t('lead')}</p>
            </div>
          </div>
          <div className="gallery">
            {gallery.map((k, i) => (
              <button id={k} key={k} className="tile" aria-label={t(k)} onClick={() => open(i)}>
                <div aria-hidden className="sample">
                  <Samples index={i} />
                </div>
                <div className="caption">
                  {t(k)}
                  <ArrowUpRight size={17} />
                </div>
              </button>
            ))}
          </div>
        </section>
        <section id="how" className="chapter">
          <div className="kicker">
            <CalendarDays size={18} />
            {t('how')}
          </div>
          <h2>
            {t('howTitle')}
            <br />
            <strong>{t('howSub')}</strong>
          </h2>
          <div className="steps">
            {[1, 2, 3].map((n) => (
              <div key={n}>
                <small>0{n}</small>
                <h3>{t('step' + n)}</h3>
                <p>{t('detail' + n)}</p>
              </div>
            ))}
          </div>
        </section>
        <section id="about" className="split chapter">
          <div>
            <h2>{t('aboutTitle')}</h2>
            <p>{t('aboutText')}</p>
            <p>{t('disclaimer')}</p>
          </div>
          <div id="faq">
            <h2>{t('faqTitle')}</h2>
            <Accordion>
              {[1, 2, 3, 4].map((n) => (
                <Accordion.Item key={n}>
                  <Accordion.Heading>
                    <Accordion.Trigger>
                      {t('q' + n)}
                      <Accordion.Indicator />
                    </Accordion.Trigger>
                  </Accordion.Heading>
                  <Accordion.Panel>
                    <Accordion.Body>{t('a' + n)}</Accordion.Body>
                  </Accordion.Panel>
                </Accordion.Item>
              ))}
            </Accordion>
          </div>
        </section>
        <section className="final">
          <h2>{t('ready')}</h2>
          <Link
            href={'/' + lang + (signed ? '/dashboard' : '/register')}
            className="btn primary large"
          >
            {t(signed ? 'dashboard' : 'startFree')}
            <ArrowRight size={18} />
          </Link>
        </section>
      </main>
      <footer className="wrap">
        <Brand />
        <button onClick={() => open(6)}>{t('privacy')}</button>
        <Link href={'/' + lang + '/login'}>{t('login')}</Link>
        <a href="#faq">{t('faq')}</a>
      </footer>
      <Modal.Backdrop
        isOpen={detail >= 0}
        onOpenChange={(v) => {
          if (!v) open(-1)
        }}
      >
        <Modal.Container>
          <Modal.Dialog>
            <Modal.CloseTrigger aria-label={t('close')} />
            {detail >= 0 && (
              <>
                <Modal.Header>
                  <Modal.Heading>{t(gallery[detail] ?? 'privacy')}</Modal.Heading>
                </Modal.Header>
                <Modal.Body>
                  {detail < 6 && (
                    <div className="sample">
                      <Samples index={detail} />
                    </div>
                  )}
                  {[2, 4].includes(detail) && <small>{t('example')}</small>}
                  <p>{t(descriptions[detail] ?? 'privacyText')}</p>
                </Modal.Body>
                <Modal.Footer>
                  {[0, 1, 2, 4, 5].includes(detail) ? (
                    preview
                  ) : (
                    <Button onPress={() => open(-1)}>{t('close')}</Button>
                  )}
                </Modal.Footer>
              </>
            )}
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </div>
  )
}
