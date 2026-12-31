import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'
import { url, key, configured } from './config'
import { cache } from 'react'
import { redirect } from 'next/navigation'
export const supabase = cache(async () => {
  const jar = await cookies()
  if (!url || !key) throw Error('Missing Supabase configuration')
  return createServerClient(url, key, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (values) => {
        try {
          values.forEach(({ name, value, options }) => jar.set(name, value, options))
        } catch {
          /* Server components rely on the proxy for token refresh. */
        }
      },
    },
  })
})
export const user = cache(async () => {
  if (!configured || !(await cookies()).getAll().some((c) => c.name.startsWith('sb-'))) return null
  return (await (await supabase()).auth.getUser()).data.user
})
export async function account(locale: string) {
  const u = await user()
  if (!u) redirect('/' + locale + '/login')
  const client = await supabase()
  const { data: profile, error } = await client
    .from('profiles')
    .select('*')
    .eq('id', u.id)
    .maybeSingle()
  if (error) throw error
  return { client, u, profile }
}
