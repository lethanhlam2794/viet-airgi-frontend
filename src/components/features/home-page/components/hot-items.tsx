import { useLocale, useTranslations } from 'next-intl'
import {
  getGenresByCategoryId,
  getLocalizedStorefrontText,
  storefrontCategories,
} from '@/components/features/home-page/data/storefront-data'

const FEATURED_CATEGORY_IDS = [
  'cat-furniture',
  'cat-apparel-accessories',
  'cat-auto-parts',
  'cat-bags-boxes',
  'cat-computers',
  'cat-consumer-electronics',
] as const

export function HotItems() {
  const locale = useLocale()
  const t = useTranslations('home')
  const categories = FEATURED_CATEGORY_IDS.map((categoryId) =>
    storefrontCategories.find((category) => category.id === categoryId),
  ).filter((category) => category !== undefined)

  return (
    <section className="py-8" aria-labelledby="hot-items-heading">
      <h2 id="hot-items-heading" className="mb-5 text-lg font-bold text-neutral-900">
        {t('hotItemsTitle')}
      </h2>
      <div className="grid grid-cols-2 gap-x-6 gap-y-7 md:grid-cols-3 xl:grid-cols-6">
        {categories.map((category) => (
          <div key={category.id}>
            <a href={category.href} className="font-semibold text-neutral-900 hover:text-red-700">
              {getLocalizedStorefrontText(category.name, locale)}
            </a>
            <ul className="mt-3 space-y-2">
              {getGenresByCategoryId(category.id).map((genre) => (
                <li key={genre.id}>
                  <a
                    href={genre.href}
                    className="text-sm leading-5 text-neutral-600 hover:text-red-700 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none"
                  >
                    {getLocalizedStorefrontText(genre.name, locale)}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
