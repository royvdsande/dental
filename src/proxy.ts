import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { url, key } from './lib/config'

export async function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname
  const locale = req.cookies.get('language')?.value === 'nl' ? 'nl' : 'en'
  if (!/^\/(en|nl)(\/|$)/.test(path)) {
    const target = req.nextUrl.clone()
    target.pathname = '/' + locale + (path === '/' ? '' : path)
    return NextResponse.redirect(target)
  }
  req.headers.set('x-next-intl-locale', path.split('/')[1])
  let response = NextResponse.next({ request: req })
  if (url && key && req.cookies.getAll().some((c) => c.name.startsWith('sb-'))) {
    const client = createServerClient(url, key, {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll(values, headers) {
          values.forEach(({ name, value }) => req.cookies.set(name, value))
          response = NextResponse.next({ request: req })
          values.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
          Object.entries(headers).forEach(([name, value]) => response.headers.set(name, value))
        },
      },
    })
    await client.auth.getClaims()
  }
  return response
}
export const config = { matcher: ['/((?!api/|_next/|_vercel/|.*\\..*).*)'] }
