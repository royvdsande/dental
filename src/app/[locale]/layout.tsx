import '@fontsource-variable/inter'
import '../globals.css'
import '../dashboard.css'
import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { ThemeProvider } from 'next-themes'
import { notFound } from 'next/navigation'
import { locales } from '@/i18n/request'
import { site } from '@/lib/config'
export async function generateMetadata({ params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params
  const t = await getTranslations({ locale })
  return {
    metadataBase: new URL(site),
    title: { default: t('title'), template: '%s | DentalBoost' },
    description: t('description'),
    openGraph: { images: ['/share.jpg'] },
  }
}
export default async function Layout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params
  if (!hasLocale(locales, locale)) notFound()
  setRequestLocale(locale)
  return (
    <html data-scroll-behavior="smooth" lang={locale} suppressHydrationWarning>
      <body>
        <NextIntlClientProvider
          locale={locale}
          messages={(await import(`../../messages/${locale}.json`)).default}
        >
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem={false}
            disableTransitionOnChange
          >
            {children}
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
