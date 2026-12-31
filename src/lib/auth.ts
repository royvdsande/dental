'use server'
import { configured, site, google } from './config'
import { user, supabase } from './server'
import { redirect } from 'next/navigation'
import { getLocale } from 'next-intl/server'
import { z } from 'zod'

export async function authenticate(mode: string, data: FormData) {
  const locale = await getLocale()
  if (!configured) return 'notReady'
  const client = await supabase()
  const back = site + '/' + locale + '/auth/'
  const destination = '/' + locale + '/dashboard'
  if (mode === 'google') {
    if (!google) return 'notReady'
    const { data, error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: back + 'callback' },
    })
    if (error || !data.url) return 'failed'
    redirect(data.url)
  }
  const email = String(data.get('email') ?? '').trim(),
    password = String(data.get('password') ?? '')
  if (mode !== 'reset' && !z.email().safeParse(email).success) return 'invalid'
  if (['reset', 'register'].includes(mode) && (password.length < 8 || password.length > 128))
    return 'weak'
  if (mode === 'reset') {
    if (!(await user())) return 'expired'
    const { error } = await client.auth.updateUser({ password })
    if (error) return error.code === 'same_password' ? 'different' : 'weak'
    redirect(destination)
  }
  if (mode === 'forgot') {
    const { error } = await client.auth.resetPasswordForEmail(email, {
      redirectTo: back + 'recovery',
    })
    if (error)
      return error.status === 429
        ? 'limited'
        : error.code === 'email_address_not_authorized'
          ? 'mailUnavailable'
          : 'failed'
    return 'sent'
  }
  if (mode === 'register') {
    const { error, data } = await client.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: back + 'callback' },
    })
    if (error)
      return error.code === 'email_address_not_authorized'
        ? 'mailUnavailable'
        : error.status === 429
          ? 'limited'
          : error.code === 'weak_password'
            ? 'weak'
            : 'failed'
    if (!data.session) return 'verify'
    redirect(destination)
  }
  if (mode !== 'login' || !password) return 'invalid'
  const { error } = await client.auth.signInWithPassword({ email, password })
  if (error)
    return error.status === 429
      ? 'limited'
      : error.code === 'email_not_confirmed'
        ? 'unverified'
        : 'invalid'
  redirect(destination)
}
export async function signOut() {
  const locale = await getLocale()
  const client = await supabase()
  const { error } = await client.auth.signOut({ scope: 'local' })
  if (error) return false
  redirect('/' + locale)
}
