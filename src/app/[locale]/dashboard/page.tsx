import { redirect } from 'next/navigation'
import { account } from '@/lib/server'
import { Dashboard } from '@/components/dashboard'
import { profileSchema } from '@/lib/schema'
import { getTranslations } from 'next-intl/server'
export async function generateMetadata() {
  const t = await getTranslations()
  return { title: t('learning'), robots: { index: false } }
}
export default async function Page({ params }: PageProps<'/[locale]/dashboard'>) {
  const { locale } = await params
  const { client, u, profile } = await account(locale)
  if (!profile) redirect('/' + locale + '/onboarding')
  if (profile.locale !== locale) redirect('/' + profile.locale + '/dashboard')
  const { data, error } = await client
    .from('study_sessions')
    .select('id,minutes,subject,created_at')
    .eq('user_id', u.id)
    .order('created_at', { ascending: false })
    .limit(1000)
  if (error) throw error
  const avatar = profile.photo
    ? (await client.storage.from('avatars').createSignedUrl(u.id + '.webp', 3600)).data?.signedUrl
    : undefined
  return (
    <Dashboard
      data={{ profile: profileSchema.parse(profile), sessions: data }}
      email={u.email}
      avatar={avatar}
    />
  )
}
