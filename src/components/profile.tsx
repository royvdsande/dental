'use client'
import { useRouter } from 'next/navigation'
import { Button, Input } from '@heroui/react'
import { useTranslations } from 'next-intl'
import { useState, useTransition } from 'react'
import { ArrowRight, Check } from 'lucide-react'
import { education, experience, goals, targets, subjects, type Profile } from '@/lib/schema'
import { saveProfile } from '@/lib/actions'

export function ProfileForm({
  value,
  onSave,
  guest = false,
  section,
}: {
  value: Profile
  onSave?: (p: Profile) => void
  guest?: boolean
  section?: 'account' | 'plan'
}) {
  const t = useTranslations()
  const router = useRouter()
  const [p, set] = useState(value),
    [step, move] = useState(1),
    [busy, start] = useTransition(),
    [message, say] = useState('')
  function select(k: 'education' | 'experience' | 'goal', list: readonly string[]) {
    return (
      <label>
        {t(k)}
        <select value={p[k]} onChange={(e) => set({ ...p, [k]: e.target.value })}>
          {list.map((o) => (
            <option key={o} value={o}>
              {t(o)}
            </option>
          ))}
        </select>
      </label>
    )
  }
  return (
    <form
      className="fields"
      onSubmit={(e) => {
        e.preventDefault()
        say('')
        if (!p.name.trim()) {
          say('name')
          return
        }
        if (!onSave && step === 1) {
          move(2)
          return
        }
        if (!p.interests.length) {
          say('choose')
          return
        }
        if (!onSave && step === 2) {
          move(3)
          return
        }
        start(async () => {
          if (!guest && !(await saveProfile(p))) {
            say('failed')
            return
          }
          if (onSave) {
            onSave(p)
            say('saved')
          } else router.push('/' + p.locale + '/dashboard')
        })
      }}
    >
      {!onSave && (
        <>
          <small>{t('step', { n: step })}</small>
          <h1>{t(['', 'onboarding', 'interests', 'daily'][step])}</h1>
        </>
      )}
      {(section === 'account' || (!section && step === 1)) && (
        <>
          <label>
            {t('name')}
            <Input
              required
              maxLength={60}
              autoComplete="given-name"
              value={p.name}
              onChange={(e) => set({ ...p, name: e.target.value })}
            />
          </label>
          {select('education', education)}
          {select('experience', experience)}
        </>
      )}
      {(section === 'plan' || (!section && step === 2)) && (
        <>
          {select('goal', goals)}
          <fieldset>
            <legend>{t('interests')}</legend>
            <div className="choices">
              {subjects.map((k) => {
                const on = p.interests.includes(k)
                return (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={on}
                    onClick={() =>
                      set({
                        ...p,
                        interests: on ? p.interests.filter((i) => i !== k) : [...p.interests, k],
                      })
                    }
                  >
                    {on && <Check size={15} />}
                    {t(k)}
                  </button>
                )
              })}
            </div>
          </fieldset>
        </>
      )}
      {(section === 'plan' || (!section && step === 3)) && (
        <>
          <fieldset>
            <legend>{t('daily')}</legend>
            <div className="choices">
              {targets.map((n) => (
                <button
                  type="button"
                  key={n}
                  aria-pressed={p.minutes === n}
                  onClick={() => set({ ...p, minutes: n })}
                >
                  {t('minute', { n })}
                </button>
              ))}
            </div>
          </fieldset>
        </>
      )}
      {(section === 'account' || (!section && step === 3)) && (
        <label>
          {t('language')}
          <select
            value={p.locale}
            onChange={(e) => set({ ...p, locale: e.target.value === 'nl' ? 'nl' : 'en' })}
          >
            <option value="en">English</option>
            <option value="nl">Nederlands</option>
          </select>
        </label>
      )}
      {message && (
        <p role="status" className={message === 'saved' ? '' : 'error'}>
          {t(message)}
        </p>
      )}
      <div className="flex gap-3">
        {!onSave && step > 1 && (
          <Button
            type="button"
            variant="secondary"
            onPress={() => {
              move(step - 1)
              say('')
            }}
          >
            {t('back')}
          </Button>
        )}
        <Button type="submit" className="action primary grow" isDisabled={busy}>
          {t(onSave ? 'save' : step === 3 ? 'finish' : 'next')}
          <ArrowRight size={17} />
        </Button>
      </div>
    </form>
  )
}
