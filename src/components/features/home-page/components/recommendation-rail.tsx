import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import {
  formatStorefrontPrice,
  getLocalizedStorefrontText,
} from '@/components/features/home-page/data/storefront-data'
import type { NavigableStorefrontProduct } from '@/components/features/home-page/types/home-page'

interface RecommendationRailProps {
  recommendations: NavigableStorefrontProduct[]
}

export function RecommendationRail({ recommendations }: RecommendationRailProps) {
  const locale = useLocale()
  const t = useTranslations('home')

  return (
    <aside
      className="hidden w-[280px] shrink-0 min-[1440px]:block"
      aria-label={t('recommendations')}
    >
      <h2 className="flex h-10 items-center text-base font-bold">{t('recommendations')}</h2>
      <div className="space-y-2">
        {recommendations.slice(0, 5).map((item) => {
          const title = getLocalizedStorefrontText(item.title, locale)

            const imageUrl = item.images[0]?.url ?? ''
            const isPlaceholder = imageUrl.includes('placehold.co')
            const imgClassName = isPlaceholder
              ? 'object-contain transition-transform group-hover:scale-105'
              : 'object-cover transition-transform group-hover:scale-105'

            return (
              <a
                key={item.id}
                href={item.href}
                className="group flex min-h-[64px] items-center gap-3"
              >
                <span className="bg-muted relative h-16 w-16 shrink-0 overflow-hidden rounded-md">
                  <Image
                    src={imageUrl}
                    alt={title}
                    fill
                    sizes="64px"
                    className={imgClassName}
                  />
                </span>
              <span className="min-w-0">
                <span className="text-foreground group-hover:text-primary-green-strong line-clamp-2 text-sm leading-5 transition-colors">
                  {title}
                </span>
                <span className="mt-0.5 block text-sm font-bold text-price">
                  {formatStorefrontPrice(item, locale)}
                </span>
              </span>
            </a>
          )
        })}
      </div>
    </aside>
  )
}
