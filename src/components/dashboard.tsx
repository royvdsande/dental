'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useState, useTransition } from 'react'
import { Button, Modal, Input, Card } from '@heroui/react'
import Link from 'next/link'
import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ChartNoAxesColumn,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
  Target,
  Trash2,
  X,
} from 'lucide-react'
import { z } from 'zod'
import { Brand, Tools } from './nav'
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
    [tab, show] = useState('dashboard'),
    [modal, open] = useState(''),
    [error, say] = useState(''),
    [busy, start] = useTransition()
  const [now, tick] = useState<Date>()
  useEffect(() => {
    const refresh = () => tick(new Date())
    const timer = setInterval(refresh, 60000)
    const init = requestAnimationFrame(() => {
      refresh()
      if (guest) {
        let d: Data = { profile: initial(lang, t('guest')), sessions: [] }
        try {
          const saved = previewSchema.safeParse(JSON.parse(localStorage.getItem(storage) || 'null'))
          if (saved.success) d = saved.data
        } catch {}
        set({ ...d, profile: { ...d.profile, locale: lang === 'nl' ? 'nl' : 'en' } })
      }
    })
    return () => {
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
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now)
    date.setDate(now.getDate() + i - 6)
    return {
      date,
      minutes: sessions.reduce(
        (sum, s) =>
          sum + (new Date(s.created_at).toDateString() === date.toDateString() ? s.minutes : 0),
        0,
      ),
    }
  })
  const today = days[6].minutes,
    max = Math.max(...days.map((d) => d.minutes), p.minutes)
  function update(next: Data) {
    if (guest) {
      try {
        localStorage.setItem(storage, JSON.stringify(next))
      } catch {
        say('failed')
        return
      }
    }
    set(next)
  }
  function dialog(name: string) {
    say('')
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
  const chart = (
    <Card className="panel">
      <div className="panelTitle">
        <h3>{t('weekly')}</h3>
        <span>{t('week')}</span>
      </div>
      <div className="weekBars">
        {days.map(({ date, minutes }) => (
          <div key={date.toDateString()}>
            <small>{minutes}</small>
            <i style={{ height: Math.max(3, (minutes / max) * 92) }} />
            <span>{date.toLocaleDateString(lang, { weekday: 'short' })}</span>
          </div>
        ))}
      </div>
    </Card>
  )
  const history = (
    <Card className="panel">
      <h3>{t('history')}</h3>
      {!sessions.length && <p>{t('empty')}</p>}
      {sessions.slice(0, tab === 'dashboard' ? 4 : 30).map((s) => (
        <div className="session" key={s.id}>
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
          <button aria-label={t('remove')} onClick={() => dialog(s.id)}>
            <Trash2 size={16} />
          </button>
        </div>
      ))}
    </Card>
  )
  const logButton = (
    <Button className="action primary" onPress={() => dialog('log')}>
      <Plus size={18} />
      {t('log')}
    </Button>
  )
  const avatarIcon = avatar ? (
    <Image className="avatar" width="38" height="38" unoptimized src={avatar} alt="" />
  ) : (
    <span className="avatar">{p.name[0].toUpperCase()}</span>
  )
  return (
    <div className="workspace">
      <aside>
        <Brand />
        <div className="sideNav">
          {[
            ['dashboard', LayoutDashboard],
            ['study', BookOpen],
            ['weekly', ChartNoAxesColumn],
            ['settings', Settings],
          ].map(([k, Icon]) => (
            <button
              key={String(k)}
              aria-current={tab === k ? 'page' : undefined}
              onClick={() => {
                show(String(k))
                say('')
              }}
            >
              <Icon size={18} />
              {t(String(k))}
            </button>
          ))}
        </div>
        <button
          className="exit"
          onClick={() => {
            if (guest) router.push('/' + lang)
            else
              start(async () => {
                if (!(await signOut())) say('failed')
              })
          }}
        >
          <LogOut size={18} />
          {t(guest ? 'exit' : 'logout')}
        </button>
      </aside>
      <main>
        <div className="workspaceHeader">
          <span>{guest ? t('guestMode') : t(tab)}</span>
          <Tools />
          <button aria-label={t('profile')} onClick={() => show('settings')}>
            {avatarIcon}
          </button>
        </div>
        <div className="workspaceBody">
          <div className="pageTitle">
            <h1>{tab === 'dashboard' ? t('greet', { name: p.name }) : t(tab)}</h1>
            {guest && (
              <Link className="btn primary" href={'/' + lang + '/register'}>
                {t('register')}
                <ArrowUpRight size={16} />
              </Link>
            )}
          </div>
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
                <ProfileForm value={p} onSave={save} guest={guest} />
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
          ) : tab === 'study' ? (
            <Card className="panel planSettings">
              <ProfileForm value={p} guest={guest} onSave={save} />
            </Card>
          ) : (
            <>
              <div className="dashGrid">
                <div>
                  <Card className="panel target">
                    <div className="panelTitle">
                      <h3>
                        <Target size={19} />
                        {t('daily')}
                      </h3>
                      <span>{t('today')}</span>
                    </div>
                    <div className="minutes">
                      {today} <span>/ {p.minutes} min</span>
                    </div>
                    <progress max={p.minutes} value={Math.min(today, p.minutes)} />
                    <div className="panelTitle">
                      <span>
                        {today >= p.minutes ? t('goalDone') : t('left', { n: p.minutes - today })}
                      </span>
                      {logButton}
                    </div>
                  </Card>
                  {tab === 'dashboard' ? (
                    <Card className="panel">
                      <div className="panelTitle">
                        <h3>{t('study')}</h3>
                        <button className="textLink" onClick={() => show('study')}>
                          {t('edit')}
                        </button>
                      </div>
                      <p>{t(p.goal)}</p>
                      {p.interests.map((k) => (
                        <button key={k} className="subjectRow" onClick={() => dialog(k)}>
                          <BookOpen size={17} />
                          {t(k)}
                          <ChevronRight size={16} />
                        </button>
                      ))}
                    </Card>
                  ) : (
                    history
                  )}
                </div>
                <div>
                  {chart}
                  {tab === 'dashboard' ? (
                    history
                  ) : (
                    <Card className="panel">
                      <h3>{t('subjects')}</h3>
                      <small>{t('week')}</small>
                      {subjects.map((k) => (
                        <div key={k} className="session">
                          <div>{t(k)}</div>
                          <b>
                            {t('minute', {
                              n: sessions
                                .filter(
                                  (s) =>
                                    s.subject === k &&
                                    days.some(
                                      (d) =>
                                        d.date.toDateString() ===
                                        new Date(s.created_at).toDateString(),
                                    ),
                                )
                                .reduce((n, s) => n + s.minutes, 0),
                            })}
                          </b>
                        </div>
                      ))}
                    </Card>
                  )}
                </div>
              </div>
              <div className="dashNote">
                <CalendarDays size={18} />
                {t('note')}
              </div>
            </>
          )}
        </div>
      </main>
      <Modal.Backdrop
        isOpen={!!modal}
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
              (modal === 'log' || subjects.some((k) => k === modal) ? (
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
                          defaultValue={String(p.minutes)}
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
