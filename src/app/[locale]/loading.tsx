import { useTranslations } from 'next-intl'
export default function Loading() {
  const t = useTranslations()
  return (
    <div role="status" className="centerPage animate-pulse">
      {t('loading')}
    </div>
  )
}
