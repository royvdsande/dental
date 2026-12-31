import { accountPage } from '@/components/account-page'
import { getTranslations } from 'next-intl/server'
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const t = await getTranslations({ locale: (await params).locale })
  return { title: t('register'), robots: { index: false } }
}
export default accountPage('register')
