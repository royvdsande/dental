'use server'
import { supabase, user } from './server'
import { cookies } from 'next/headers'
export async function changeLanguage(locale: string) {
  if (locale !== 'nl' && locale !== 'en') return
  ;(await cookies()).set('language', locale, { path: '/', maxAge: 31536000, sameSite: 'lax' })
  const u = await user()
  if (u) await (await supabase()).from('profiles').update({ locale }).eq('id', u.id)
}

import { profileSchema, sessionSchema } from './schema'
import { revalidatePath } from 'next/cache'
import sharp from 'sharp'
export async function saveProfile(input: unknown) {
  const profile = profileSchema.safeParse(input),
    u = await user()
  if (!profile.success || !u) return false
  const { error } = await (await supabase()).from('profiles').upsert({ id: u.id, ...profile.data })
  if (!error) {
    ;(await cookies()).set('language', profile.data.locale, {
      path: '/',
      maxAge: 31536000,
      sameSite: 'lax',
    })
    revalidatePath('/[locale]/dashboard', 'page')
  }
  return !error
}
export async function logTime(input: unknown) {
  const s = sessionSchema.safeParse(input),
    u = await user()
  if (!s.success || !u) return null
  const { data } = await (
    await supabase()
  )
    .from('study_sessions')
    .insert({ user_id: u.id, ...s.data })
    .select('id,minutes,subject,created_at')
    .single()
  return data
}
export async function removeSession(id: string) {
  const u = await user()
  if (!u) return false
  const { error } = await (
    await supabase()
  )
    .from('study_sessions')
    .delete()
    .eq('user_id', u.id)
    .eq('id', id)
  return !error
}
export async function upload(data: FormData) {
  const u = await user(),
    img = data.get('photo')
  if (
    !u ||
    !(img instanceof File) ||
    img.size > 2097152 ||
    !['image/png', 'image/jpeg', 'image/webp'].includes(img.type)
  )
    return false
  try {
    const source = sharp(await img.arrayBuffer(), { limitInputPixels: 18e6 })
    const { format } = await source.metadata()
    if (!['png', 'jpeg', 'webp'].includes(format)) return false
    const photo = await source.rotate().resize(320, 320).webp().toBuffer()
    const client = await supabase()
    const { error } = await client.storage
      .from('avatars')
      .upload(u.id + '.webp', photo, { contentType: 'image/webp', upsert: true, cacheControl: '0' })
    if (error) return false
    const update = await client.from('profiles').update({ photo: true }).eq('id', u.id)
    return !update.error
  } catch {
    return false
  }
}
export async function deleteAccount(confirmation: string) {
  const u = await user()
  if (!u || u.email !== confirmation) return false
  const client = await supabase()
  const { error, data } = await client.functions.invoke('delete-account', {
    body: { confirmation },
  })
  if (error || !data?.deleted) return false
  await client.auth.signOut({ scope: 'local' })
  return true
}
