import { NextResponse } from 'next/server'
import { supabase } from '@/lib/server'
import { site, configured } from '@/lib/config'
export async function GET(request: Request, { params }: RouteContext<'/[locale]/auth/[flow]'>) {
  const { flow, locale } = await params
  const code = new URL(request.url).searchParams.get('code')
  let next = 'login?expired=1'
  if (configured && code && ['callback', 'recovery'].includes(flow)) {
    const { error } = await (await supabase()).auth.exchangeCodeForSession(code)
    if (!error) next = flow === 'recovery' ? 'reset' : 'dashboard'
  }
  const response = NextResponse.redirect(site + '/' + locale + '/' + next)
  response.headers.set('Cache-Control', 'private, no-store')
  return response
}
