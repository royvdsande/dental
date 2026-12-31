'use client'
import { useTranslations } from 'next-intl'
export default function ErrorPage({ reset }: { reset: () => void }) {
  const t = useTranslations()
  return (
    <main className="centerPage">
      <div className="formCard">
        <p>{t('dataError')}</p>
        <button className="btn primary" onClick={() => reset()}>
          {t('retry')}
        </button>
      </div>
    </main>
  )
}
