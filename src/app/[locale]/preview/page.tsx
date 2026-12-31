import { Dashboard } from '@/components/dashboard'
import { getTranslations } from 'next-intl/server'
export async function generateMetadata() {
  const t = await getTranslations()
  return { title: t('learning'), robots: { index: false } }
}
export default function Page() {
  return <Dashboard />
}
