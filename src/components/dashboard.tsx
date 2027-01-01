'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useState, useTransition } from 'react'
import { Button, Modal, Input, Card } from '@heroui/react'
import Link from 'next/link'
import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { ArrowUpRight, LogOut, Plus, X } from 'lucide-react'
import { Learning, FocusTimer } from './learning'
import { motion } from 'motion/react'
import { z } from 'zod'
import { Brand, Tools } from './nav'
import { Insights } from './insights'
import { ProfileForm } from './profile'
import {
  subjects,
  type Profile,
  type Session,
  initial,
  profileSchema,
  sessionSchema,
} from '@/lib/schema'
import { logTime, removeSession, deleteAccount, upload, changeLanguage } from '@/lib/actions'
import { signOut } from '@/lib/auth'
type Data = { profile: Profile; sessions: Session[] }
const storage = 'dentalboost-preview'
const previewSchema = z.object({
  profile: profileSchema,
  sessions: z.array(sessionSchema.extend({ id: z.string(), created_at: z.iso.datetime() })),
})
export function Dashboard({
  data,
  email,
  avatar,
}: {
  data?: Data
  email?: string
  avatar?: string
}) {
  const t = useTranslations(),
    lang = useLocale(),
    guest = !data
  const router = useRouter()
  const [state, set] = useState<Data | undefined>(data),
    [tab, show] = useState('learning'),
    [modal, open] = useState(''),
    [error, say] = useState(''),
    [busy, start] = useTransition()
  const [view, selectView] = useState('overview'),
    [sample, setSample] = useState(false),
    [loggedMinutes, setLoggedMinutes] = useState<number>()
  const [exercise, setExercise] = useState('')
  const [now, tick] = useState<Date>()
  useEffect(() => {
    const sync = () => {
      setExercise(location.hash.slice(1))
      show('learning')
    }
    window.addEventListener('hashchange', sync)
    const refresh = () => tick(new Date())
    const timer = setInterval(refresh, 60000)
    const init = requestAnimationFrame(() => {
      refresh()
      setExercise(location.hash.slice(1))
      if (guest) {
        let d: Data = { profile: initial(lang, t('guest')), sessions: [] }
        try {
          const saved = previewSchema.safeParse(JSON.parse(localStorage.getItem(storage) || 'null'))
          setSample(!saved.success)
          if (saved.success) d = saved.data
        } catch {}
        set({ ...d, profile: { ...d.profile, locale: lang === 'nl' ? 'nl' : 'en' } })
      }
    })
    return () => {
      window.removeEventListener('hashchange', sync)
      clearInterval(timer)
      cancelAnimationFrame(init)
    }
  }, [guest, lang, t])
  if (!state || !now)
    return (
      <main className="centerPage" role="status">
        {t('loading')}
      </main>
    )
  const { profile: p, sessions } = state
  function navigate(key: string) {
    if (location.hash) history.replaceState(null, '', location.pathname + location.search)
    setExercise('')
    show(key)
    say('')
  }
  const today = sessions
    .filter((row) => new Date(row.created_at).toDateString() === now.toDateString())
    .reduce((sum, row) => sum + row.minutes, 0)
  const duration = p.minutes > today ? p.minutes - today : p.minutes
  const timed = modal.startsWith('focus:')
  function update(next: Data) {
    tick(new Date())
    if (guest) {
      try {
        localStorage.setItem(storage, JSON.stringify(next))
      } catch {
        say('failed')
        return
      }
    }
    setSample(false)
    set(next)
  }
  function dialog(name: string) {
    say('')
    setLoggedMinutes(undefined)
    open(name)
  }
  function save(profile: Profile) {
    update({ profile, sessions })
    if (profile.locale !== lang)
      start(async () => {
        if (guest) await changeLanguage(profile.locale)
        router.push('/' + profile.locale + (guest ? '/preview' : '/dashboard'))
      })
  }
  const avatarIcon = avatar ? (
    <Image className="avatar" width="38" height="38" unoptimized src={avatar} alt="" />
  ) : (
    <span className="avatar">
      {p.name
        .split(/\s+/)
        .slice(0, 2)
        .map((n) => n[0])
        .join('')
        .toUpperCase()}
    </span>
  )
  return (
    <div className="glassPage">
      <header className="studyHeader">
        <Brand />
        <nav className="segments" aria-label={t('learning')}>
          {(['learning', 'plan', 'progressTab'] as const).map((k) => (
            <button
              key={k}
              aria-current={tab === k ? 'page' : undefined}
              onClick={() => navigate(k)}
            >
              {tab === k && (
                <motion.i
                  layoutId="learnTab"
                  transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                />
              )}
              <span>{t(k)}</span>
            </button>
          ))}
        </nav>
        <div className="right">
          <Tools />
          <button
            className="accountTrigger"
            aria-label={t('settings')}
            title={t('settings')}
            onClick={() => navigate('settings')}
          >
            {avatarIcon}
          </button>
        </div>
      </header>
      <main key={tab} className="workspace">
        {tab !== 'learning' && (
          <div className="learnHeading">
            <h1>{t(tab)}</h1>
            {tab === 'progressTab' && (
              <Button size="sm" onPress={() => dialog('log')}>
                <Plus size={15} />
                {t('log')}
              </Button>
            )}
          </div>
        )}
        {error && !modal && (
          <p className="error" role="alert">
            {t(error)}
          </p>
        )}
        {tab === 'settings' ? (
          <div className="dashGrid">
            <Card className="panel">
              <h3>{t('profile')}</h3>
              {email && <p>{email}</p>}
              <ProfileForm value={p} onSave={save} guest={guest} section="account" />
            </Card>
            <div>
              {!guest && (
                <Card className="panel">
                  <h3>{t('photo')}</h3>
                  {avatarIcon}
                  <form
                    className="fields"
                    onSubmit={(e) => {
                      e.preventDefault()
                      const f = new FormData(e.currentTarget)
                      start(async () => {
                        if (await upload(f)) location.reload()
                        else say('photoError')
                      })
                    }}
                  >
                    <input
                      aria-label={t('photo')}
                      type="file"
                      name="photo"
                      required
                      accept="image/png,image/webp,image/jpeg"
                    />
                    <Button type="submit" className="action secondary" isDisabled={busy}>
                      {t('save')}
                    </Button>
                  </form>
                  <Link className="textLink" href={'/' + lang + '/forgot'}>
                    {t('reset')}
                  </Link>
                </Card>
              )}
              <Card className="panel">
                <h3>{t(guest ? 'clear' : 'delete')}</h3>
                <p>{t(guest ? 'clearText' : 'deleteText')}</p>
                <Button variant="danger-soft" onPress={() => dialog('delete')}>
                  {t(guest ? 'clear' : 'delete')}
                </Button>
              </Card>
            </div>
          </div>
        ) : tab === 'plan' ? (
          <Card className="panel planSettings">
            <ProfileForm value={p} guest={guest} onSave={save} section="plan" />
          </Card>
        ) : tab === 'learning' ? (
          <Learning
            exercise={exercise}
            now={now}
            profile={p}
            today={today}
            edit={() => navigate('plan')}
            log={dialog}
            record={(n, subject = 'anatomy') => {
              dialog(subject)
              setLoggedMinutes(n)
            }}
            focus={(k) => dialog('focus:' + k)}
          />
        ) : (
          <Insights
            now={now}
            profile={p}
            sessions={sessions}
            guest={guest}
            sample={sample}
            onSample={() => setSample(!sample)}
            edit={() => navigate('plan')}
            log={dialog}
            remove={dialog}
            view={view}
            selectView={selectView}
          />
        )}
      </main>
      <div className="workspaceFoot">
        {guest && (
          <>
            <span>{t('guestMode')}</span>
            <Link href={'/' + lang + '/register'}>
              {t('register')}
              <ArrowUpRight size={14} />
            </Link>
          </>
        )}
        <button
          onClick={() => {
            if (guest) router.push('/' + lang)
            else
              start(async () => {
                if (!(await signOut())) say('failed')
              })
          }}
        >
          <LogOut size={14} />
          {t(guest ? 'exit' : 'logout')}
        </button>
      </div>
      <Modal.Backdrop
        isOpen={!!modal}
        isDismissable={!timed}
        onOpenChange={(v) => {
          if (!v) dialog('')
        }}
      >
        <Modal.Container>
          <Modal.Dialog>
            <Modal.CloseTrigger aria-label={t('close')}>
              <X size={17} />
            </Modal.CloseTrigger>
            {modal &&
              (timed ? (
                <>
                  <Modal.Header>
                    <Modal.Heading>{t(modal.slice(6))}</Modal.Heading>
                  </Modal.Header>
                  <Modal.Body>
                    <FocusTimer
                      minutes={duration}
                      cancel={() => dialog('')}
                      finish={(n) => {
                        dialog(modal.slice(6))
                        setLoggedMinutes(n)
                      }}
                    />
                  </Modal.Body>
                </>
              ) : modal === 'log' || subjects.some((k) => k === modal) ? (
                <>
                  <Modal.Header>
                    <Modal.Heading>{t('log')}</Modal.Heading>
                  </Modal.Header>
                  <Modal.Body>
                    <form
                      className="fields"
                      onSubmit={(e) => {
                        e.preventDefault()
                        const f = new FormData(e.currentTarget)
                        const item = sessionSchema.parse({
                          subject: f.get('subject'),
                          minutes: Number(f.get('minutes')),
                        })
                        start(async () => {
                          const row = guest
                            ? {
                                ...item,
                                id: crypto.randomUUID(),
                                created_at: new Date().toISOString(),
                              }
                            : await logTime(item)
                          if (!row) {
                            say('failed')
                            return
                          }
                          dialog('')
                          update({ profile: p, sessions: [row, ...sessions] })
                        })
                      }}
                    >
                      <label>
                        {t('subject')}
                        <select
                          name="subject"
                          defaultValue={modal === 'log' ? p.interests[0] : modal}
                        >
                          {subjects.map((k) => (
                            <option key={k} value={k}>
                              {t(k)}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label>
                        {t('duration')}
                        <Input
                          type="number"
                          min={1}
                          max={480}
                          required
                          defaultValue={String(loggedMinutes ?? p.minutes)}
                          name="minutes"
                        />
                      </label>
                      <Button type="submit" isDisabled={busy} className="action primary">
                        {t('add')}
                      </Button>
                    </form>
                  </Modal.Body>
                </>
              ) : (
                <>
                  <Modal.Header>
                    <Modal.Heading>
                      {t(modal === 'delete' ? (guest ? 'clear' : 'delete') : 'confirmRemove')}
                    </Modal.Heading>
                  </Modal.Header>
                  <Modal.Body>
                    <form
                      className="fields"
                      onSubmit={(e) => {
                        e.preventDefault()
                        const confirmation = String(new FormData(e.currentTarget).get('email'))
                        start(async () => {
                          if (modal === 'delete') {
                            if (guest) localStorage.removeItem(storage)
                            else if (!(await deleteAccount(confirmation))) {
                              say('failed')
                              return
                            }
                            router.push('/' + lang)
                          } else if (guest || (await removeSession(modal))) {
                            update({ profile: p, sessions: sessions.filter((s) => s.id !== modal) })
                            dialog('')
                          } else say('failed')
                        })
                      }}
                    >
                      {modal === 'delete' && (
                        <>
                          <p>{t(guest ? 'clearText' : 'deleteText')}</p>
                          {!guest && (
                            <label>
                              {email}
                              <Input required type="email" name="email" />
                            </label>
                          )}
                        </>
                      )}
                      <Button type="submit" variant="danger" isDisabled={busy}>
                        {t(modal === 'delete' ? (guest ? 'clear' : 'delete') : 'remove')}
                      </Button>
                    </form>
                  </Modal.Body>
                </>
              ))}
            {error && (
              <p role="alert" className="error">
                {t(error)}
              </p>
            )}
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </div>
  )
}
