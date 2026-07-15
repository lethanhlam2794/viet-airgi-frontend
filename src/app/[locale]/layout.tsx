import type { Metadata } from 'next'
import { NextIntlClientProvider, hasLocale } from 'next-intl'
import { getMessages } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { routing } from '@/i18n/routing'
import { ApplicationProviders } from '@/providers'
import '@/styles/index.css'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const titles: Record<string, string> = {
    vi: 'Viet Airgi Storefront',
    en: 'Viet Airgi Storefront',
    ja: 'Viet Airgi Storefront',
  }

  return {
    title: titles[locale] ?? 'Viet Airgi Storefront',
  }
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params

  if (!hasLocale(routing.locales, locale)) {
    notFound()
  }

  const messages = await getMessages()

  return (
    <html lang={locale} suppressHydrationWarning>
      <body>
        <NextIntlClientProvider messages={messages}>
          <ApplicationProviders>
            <main>{children}</main>
          </ApplicationProviders>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
