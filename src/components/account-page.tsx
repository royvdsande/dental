import { redirect } from 'next/navigation'
import { user } from '@/lib/server'
import { Header } from '@/components/nav'
import { AuthForm } from '@/components/auth-form'

export function accountPage(auth: 'register' | 'login' | 'forgot' | 'reset') {
  return async function Account({
    params,
    searchParams,
  }: {
    params: Promise<{ locale: string }>
    searchParams: Promise<{ expired?: string }>
  }) {
    const { locale } = await params
    const u = await user()
    if (u && (auth === 'register' || auth === 'login')) redirect('/' + locale + '/dashboard')
    if (!u && auth === 'reset') redirect('/' + locale + '/forgot?expired=1')
    return (
      <>
        <Header simple />
        <main className="centerPage">
          <AuthForm mode={auth} expired={!!(await searchParams).expired} />
        </main>
      </>
    )
  }
}
