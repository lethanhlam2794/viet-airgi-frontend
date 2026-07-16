'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { storefrontBanners } from '@/components/features/home-page/data/storefront-mock.generated'
import { getLocalizedStorefrontText } from '@/components/features/home-page/data/storefront-data'

const BANNER_GRADIENTS = {
  blue: 'from-[#063f8c]/90 via-[#0b65b4]/45 to-transparent',
  green: 'from-[#14532d]/90 via-[#15803d]/40 to-transparent',
  rose: 'from-[#881337]/90 via-[#be123c]/40 to-transparent',
} as const

export function HomeBannerCarousel() {
  const locale = useLocale()
  const t = useTranslations('home')
  const [activeIndex, setActiveIndex] = useState(0)
  const banners = storefrontBanners
  const banner = banners[activeIndex]
  const objectPosition = `${banner.focalPosition.x * 100}% ${banner.focalPosition.y * 100}%`

  function showPreviousBanner() {
    setActiveIndex((current) => (current - 1 + banners.length) % banners.length)
  }

  function showNextBanner() {
    setActiveIndex((current) => (current + 1) % banners.length)
  }

  return (
    <div
      className="group relative h-[400px] overflow-hidden rounded-lg bg-[#167bd5]"
      role="region"
      aria-roledescription="carousel"
      aria-label={t('bannerCarousel')}
    >
      <Image
        key={banner.id}
        src={banner.image}
        alt={getLocalizedStorefrontText(banner.alt, locale)}
        fill
        priority
        sizes="(min-width: 1440px) 848px, (min-width: 1024px) calc(100vw - 328px), calc(100vw - 32px)"
        className="object-cover"
        style={{ objectPosition }}
      />
      <div
        className={`absolute inset-0 bg-gradient-to-r ${BANNER_GRADIENTS[banner.tone]}`}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full max-w-[520px] flex-col justify-center px-12 text-white md:px-16">
        <span className="mb-3 text-sm font-bold tracking-[0.14em] uppercase">
          {getLocalizedStorefrontText(banner.eyebrow, locale)}
        </span>
        <span className="text-3xl leading-tight font-extrabold md:text-5xl" aria-live="polite">
          {getLocalizedStorefrontText(banner.title, locale)}
        </span>
        <span className="mt-4 max-w-[460px] text-base leading-6 text-white/90">
          {getLocalizedStorefrontText(banner.description, locale)}
        </span>
        <a
          href={`/${locale}/products`}
          className="bg-brand text-brand-foreground mt-6 inline-flex h-11 w-fit items-center rounded-full px-6 text-sm font-bold shadow-sm transition-transform duration-200 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          {getLocalizedStorefrontText(banner.cta, locale)}
        </a>
      </div>

      <button
        type="button"
        onClick={showPreviousBanner}
        aria-label={t('previousBanner')}
        className="absolute top-1/2 left-3 z-20 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-neutral-900 shadow-md transition-colors duration-200 hover:bg-white focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        <ChevronLeft className="h-6 w-6" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={showNextBanner}
        aria-label={t('nextBanner')}
        className="absolute top-1/2 right-3 z-20 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-neutral-900 shadow-md transition-colors duration-200 hover:bg-white focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        <ChevronRight className="h-6 w-6" aria-hidden="true" />
      </button>

      <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/30 px-3 py-2">
        {banners.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveIndex(index)}
            aria-label={t('goToBanner', { number: index + 1 })}
            aria-current={index === activeIndex ? 'true' : undefined}
            className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-full focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
          >
            <span
              className={`block h-2.5 w-2.5 rounded-full transition-colors duration-200 ${
                index === activeIndex ? 'bg-red-500' : 'bg-white/65 hover:bg-white'
              }`}
              aria-hidden="true"
            />
          </button>
        ))}
      </div>
    </div>
  )
}
