import { Header } from '@/components/nav'
import { ProfileForm } from '@/components/profile'
import { initial } from '@/lib/schema'
import { account } from '@/lib/server'
import { redirect } from 'next/navigation'
export const metadata = { robots: { index: false } }
export default async function Page({ params }: PageProps<'/[locale]/onboarding'>) {
  const { locale } = await params
  const { profile, u } = await account(locale)
  if (profile) redirect('/' + profile.locale + '/dashboard')
  const name = u.user_metadata?.given_name
  return (
    <>
      <Header simple />
      <main className="centerPage">
        <div className="formCard">
          <ProfileForm value={initial(locale, typeof name === 'string' ? name.slice(0, 60) : '')} />
        </div>
      </main>
    </>
  )
}
