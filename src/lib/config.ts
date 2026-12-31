export const url = process.env.NEXT_PUBLIC_SUPABASE_URL
export const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
export const configured = !!(url && key)
export const site = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.NODE_ENV === 'development'
    ? 'http://localhost:3000'
    : 'https://dentalboost.royvds.nl')
).replace(/\/$/, '')
export const google = configured && process.env.NEXT_PUBLIC_GOOGLE_ENABLED === 'true'
