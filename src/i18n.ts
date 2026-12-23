import { notFound } from 'next/navigation'
import { getRequestConfig } from 'next-intl/server'

const locales = ['pt-BR', 'pt-PT', 'en', 'fr'] as const
type Locale = (typeof locales)[number]

// next-intl 3.22+: read the locale from `requestLocale` and return it.
export default getRequestConfig(async ({ requestLocale }) => {
  const locale = await requestLocale
  if (!locale || !locales.includes(locale as Locale)) notFound()

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  }
})
