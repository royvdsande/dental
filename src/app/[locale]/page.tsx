import { Landing } from '@/components/landing'
import { user } from '@/lib/server'
import { site } from '@/lib/config'
export async function generateMetadata({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params
  return {
    alternates: {
      canonical: site + '/' + locale,
      languages: { en: site + '/en', nl: site + '/nl' },
    },
  }
}
export default async function Page() {
  return <Landing signed={!!(await user())} />
}
