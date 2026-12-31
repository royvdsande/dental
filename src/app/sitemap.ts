import { site } from '@/lib/config'
export default function sitemap() {
  return ['en', 'nl'].map((locale) => ({
    url: site + '/' + locale,
    alternates: { languages: { en: site + '/en', nl: site + '/nl' } },
  }))
}
