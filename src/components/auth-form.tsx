'use client'
import { useState, useTransition } from 'react'
import { Button, InputGroup, TextField, Label } from '@heroui/react'
import { ArrowRight, Eye, EyeOff, MailCheck, Mail, LockKeyhole } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import Link from 'next/link'
import { authenticate } from '@/lib/auth'
import { configured, google } from '@/lib/config'
export function AuthForm({ mode, expired }: { mode: string; expired: boolean }) {
  const t = useTranslations(),
    base = '/' + useLocale() + '/'
  const login = mode === 'login',
    register = mode === 'register',
    forgot = mode === 'forgot'
  const [message, set] = useState(expired ? 'expired' : ''),
    [visible, toggle] = useState(false),
    [busy, start] = useTransition()
  const sent = message === 'sent' || message === 'verify'
  function submit(action: string, data: FormData) {
    start(async () => {
      set(await authenticate(action, data))
    })
  }
  return (
    <section className="authForm">
      {sent ? (
        <div className="sent">
          <MailCheck size={44} />
          <h1>{t('mail')}</h1>
          <p>{t(message)}</p>
        </div>
      ) : (
        <>
          <h1>{t(login ? 'welcome' : mode)}</h1>
          <p>{t(mode + 'Info')}</p>
          {(login || register) && google && (
            <>
              <Button
                type="button"
                className="googleAction"
                variant="tertiary"
                fullWidth
                isDisabled={busy}
                onPress={() => submit('google', new FormData())}
              >
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden>
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5 5 0 0 1-2.2 3.32v2.76h3.57c2.09-1.92 3.27-4.75 3.27-8.09Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76A6.6 6.6 0 0 1 5.8 14.1H2.1v2.84A11 11 0 0 0 12 23Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.1a11 11 0 0 0 0 9.88Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.07.56 4.21 1.65l3.15-3.15A10.6 10.6 0 0 0 12 1a11 11 0 0 0-9.9 6.06l3.7 2.84A6.54 6.54 0 0 1 12 5.38Z"
                  />
                </svg>
                {t('google')}
              </Button>
              <div className="divide">{t('or')}</div>
            </>
          )}
          <form
            className="authFields"
            onSubmit={(e) => {
              e.preventDefault()
              submit(mode, new FormData(e.currentTarget))
            }}
          >
            {mode !== 'reset' && (
              <TextField name="email" type="email" isRequired autoComplete="email" fullWidth>
                <Label>{t('email')}</Label>
                <InputGroup fullWidth>
                  <InputGroup.Prefix>
                    <Mail size={16} />
                  </InputGroup.Prefix>
                  <InputGroup.Input maxLength={254} placeholder={t('emailHint')} />
                </InputGroup>
              </TextField>
            )}
            {!forgot && (
              <TextField
                name="password"
                type={visible ? 'text' : 'password'}
                isRequired
                fullWidth
                autoComplete={login ? 'current-password' : 'new-password'}
                minLength={login ? 1 : 8}
                maxLength={128}
              >
                <Label>{t('password')}</Label>
                <InputGroup fullWidth>
                  <InputGroup.Prefix>
                    <LockKeyhole size={16} />
                  </InputGroup.Prefix>
                  <InputGroup.Input placeholder="••••••••" />
                  <InputGroup.Suffix>
                    <button
                      type="button"
                      className="flex"
                      aria-label={t('showPass')}
                      aria-pressed={visible}
                      onClick={() => toggle(!visible)}
                    >
                      {visible ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </InputGroup.Suffix>
                </InputGroup>
                {!login && <span className="hint">{t('passwordHint')}</span>}
              </TextField>
            )}
            {login && (
              <Link className="textLink forgot" href={base + 'forgot'}>
                {t('forgot')}
              </Link>
            )}
            {(!configured || message) && (
              <p className="error" role="alert">
                {t(!configured ? 'notReady' : message)}
              </p>
            )}
            {configured ? (
              <Button isDisabled={busy} className="action primary" type="submit">
                {t(busy ? 'loading' : forgot ? 'send' : mode)}
                <ArrowRight size={18} />
              </Button>
            ) : (
              <Link className="btn primary" href={base + 'preview'}>
                {t('demo')}
              </Link>
            )}
          </form>
        </>
      )}
      <div className="formBottom">
        {!sent && (login || register) ? (
          <>
            {t(login ? 'newHere' : 'returning')}{' '}
            <Link className="textLink" href={base + (login ? 'register' : 'login')}>
              {t(login ? 'register' : 'login')}
            </Link>
          </>
        ) : (
          <Link className="textLink" href={base + 'login'}>
            {t('backLogin')}
          </Link>
        )}
      </div>
    </section>
  )
}
