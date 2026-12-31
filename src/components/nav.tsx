'use client'
import Link from 'next/link'
import Image from 'next/image'
import mark from '@/app/icon.svg'
import { useLocale, useTranslations } from 'next-intl'
import { usePathname } from 'next/navigation'
import { useTheme } from 'next-themes'
import { Button } from '@heroui/react'
import { Moon, Sun, Globe2, ChevronDown, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { ScrollHeader } from './scroll-header'
import { changeLanguage } from '@/lib/actions'

export function Brand() {
  const lang = useLocale()
  return (
    <Link className="brand" href={'/' + lang}>
      <Image src={mark} width={30} height={30} unoptimized alt="" />
      <span>
        Dental<b>Boost</b>
      </span>
    </Link>
  )
}
export function Tools() {
  const lang = useLocale(),
    t = useTranslations(),
    path = usePathname()
  const { resolvedTheme, setTheme } = useTheme()
  return (
    <div className="tools">
      <label className="languages">
        <Globe2 size={18} />
        {lang.toUpperCase()}
        <ChevronDown size={14} />
        <select
          aria-label={t('language')}
          value={lang}
          onChange={async (e) => {
            const next = e.target.value
            await changeLanguage(next)
            window.location.assign(
              new URL('/' + next + path.slice(3) + location.hash, window.location.origin),
            )
          }}
        >
          <option value="en">English</option>
          <option value="nl">Nederlands</option>
        </select>
      </label>
      <Button
        variant="ghost"
        isIconOnly
        aria-label={t('theme')}
        onPress={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
      >
        <Moon size={20} className="moon" />
        <Sun size={20} className="sun" />
      </Button>
    </div>
  )
}
export function Header({ simple = false, signed = false }: { simple?: boolean; signed?: boolean }) {
  const t = useTranslations(),
    lang = useLocale()
  const [open, toggle] = useState(false)
  const links = ['how', 'about', 'faq'].map((k) => (
    <Link key={k} href={'/' + lang + '#' + k} onClick={() => toggle(false)}>
      {t(k)}
    </Link>
  ))
  const account = signed ? (
    <Link className="btn primary" href={'/' + lang + '/dashboard'}>
      {t('dashboard')}
    </Link>
  ) : (
    <>
      <Link className="loginLink" href={'/' + lang + '/login'}>
        {t('login')}
      </Link>
      <Link className="btn primary" href={'/' + lang + '/register'}>
        {t('start')}
      </Link>
    </>
  )
  return (
    <ScrollHeader simple={simple} close={() => toggle(false)}>
      <div className="wrap headerRow">
        <Brand />
        {!simple && (
          <nav>
            <div className="drop">
              <button aria-expanded={open} onClick={() => toggle(!open)}>
                {t('features')}
                <ChevronDown size={13} />
              </button>
              {open && (
                <div className="dropList">
                  {['anatomyView', 'planner', 'dailyGoals', 'flash', 'activity', 'mirror'].map(
                    (k) => (
                      <button
                        key={k}
                        onClick={() => {
                          toggle(false)
                          document.getElementById(k)?.click()
                        }}
                      >
                        {t(k)}
                      </button>
                    ),
                  )}
                  <Tools />
                </div>
              )}
            </div>
            {links}
          </nav>
        )}
        <div className="right">
          <Tools />
          {!simple && (
            <>
              <div className="account">{account}</div>
              <Button
                className="burger"
                isIconOnly
                variant="ghost"
                aria-expanded={open}
                aria-label={t('menu')}
                onPress={() => toggle(!open)}
              >
                {open ? <X /> : <Menu />}
              </Button>
            </>
          )}
        </div>
      </div>
      {open && (
        <div className="mobileNav">
          <Link href={'/' + lang + '#features'} onClick={() => toggle(false)}>
            {t('features')}
          </Link>
          {links}
          {account}
        </div>
      )}
    </ScrollHeader>
  )
}
