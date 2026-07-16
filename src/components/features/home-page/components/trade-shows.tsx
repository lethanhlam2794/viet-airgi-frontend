import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { CalendarDays, MapPin } from 'lucide-react'
import { createPlaceholderImageUrl } from '@/components/features/home-page/data/storefront-data'
import type { PlaceholderTone } from '@/components/features/home-page/data/storefront-visual-config'

const TRADE_SHOWS: ReadonlyArray<{
  id: string
  titleKey: string
  durationKey: string
  locationKey: string
  tone: PlaceholderTone
}> = [
  {
    id: 'iwf-shenzhen-2026',
    titleKey: 'tradeShowIwfTitle',
    durationKey: 'tradeShowIwfDuration',
    locationKey: 'tradeShowIwfLocation',
    tone: 'tradeshow-green',
  },
  {
    id: 'digitech-asean-2026',
    titleKey: 'tradeShowDigitechTitle',
    durationKey: 'tradeShowDigitechDuration',
    locationKey: 'tradeShowDigitechLocation',
    tone: 'tradeshow-purple',
  },
  {
    id: 'mega-show-bangkok-2026',
    titleKey: 'tradeShowMegaTitle',
    durationKey: 'tradeShowMegaDuration',
    locationKey: 'tradeShowMegaLocation',
    tone: 'tradeshow-orange',
  },
]

export function TradeShows() {
  const t = useTranslations('home')

  return (
    <section
      className="border border-neutral-300 bg-white px-5 py-7"
      aria-labelledby="tradeshows-heading"
    >
      <div className="relative text-center">
        <h2 id="tradeshows-heading" className="text-xl font-bold text-neutral-900">
          {t('tradeShowsTitle')}
        </h2>
        <p className="mt-1 text-sm text-neutral-500">{t('tradeShowsSubtitle')}</p>
        <a
          href="#"
          className="absolute top-0 right-0 hidden min-h-10 items-center bg-red-600 px-5 text-sm font-bold text-white hover:bg-red-700 sm:inline-flex"
        >
          {t('viewMore')}
        </a>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_1.05fr]">
        <a href="#" className="group relative min-h-[400px] overflow-hidden bg-violet-950">
          <Image
            src={createPlaceholderImageUrl(
              760,
              460,
              t('featuredTradeShowTitle'),
              'tradeshow-featured',
            )}
            alt={t('featuredTradeShowImageAlt')}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-violet-950/95 via-violet-900/30 to-transparent" />
          <span className="absolute inset-x-0 bottom-0 p-6 text-white">
            <span className="block text-2xl font-bold">{t('featuredTradeShowTitle')}</span>
            <span className="mt-3 flex items-center gap-2 text-sm text-white/85">
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
              {t('featuredTradeShowDuration')}
            </span>
            <span className="mt-1 flex items-center gap-2 text-sm text-white/85">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              {t('featuredTradeShowLocation')}
            </span>
          </span>
        </a>

        <div className="divide-y divide-neutral-200">
          {TRADE_SHOWS.map((event) => {
            const title = t(event.titleKey)

            return (
              <a
                key={event.id}
                href="#"
                className="group grid gap-4 py-4 first:pt-0 sm:grid-cols-[190px_1fr]"
              >
                <span className="relative h-32 overflow-hidden bg-neutral-100">
                  <Image
                    src={createPlaceholderImageUrl(380, 256, title, event.tone)}
                    alt={t('tradeShowImageAlt', { title })}
                    fill
                    sizes="190px"
                    className="object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                </span>
                <span className="flex flex-col justify-center">
                  <span className="font-bold text-neutral-900 group-hover:text-red-700">
                    {title}
                  </span>
                  <span className="mt-2 flex items-start gap-2 text-sm text-neutral-500">
                    <CalendarDays className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    {t(event.durationKey)}
                  </span>
                  <span className="mt-1 flex items-start gap-2 text-sm text-neutral-500">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    {t(event.locationKey)}
                  </span>
                </span>
              </a>
            )
          })}
        </div>
      </div>
    </section>
  )
}
