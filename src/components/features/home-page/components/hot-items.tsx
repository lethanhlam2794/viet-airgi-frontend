import { useLocale, useTranslations } from 'next-intl'
import {
  getGenresByCategoryId,
  getHotCategoryIds,
  getLocalizedStorefrontText,
} from '@/components/features/home-page/data/storefront-data'
import { storefrontCategories } from '@/components/features/home-page/data/storefront-mock.generated'
import { getCategoryProductsHref } from '@/constants/routes'

export function HotItems() {
  const locale = useLocale()
  const t = useTranslations('home')
  const hotCategoryIds = getHotCategoryIds()
  const categories = hotCategoryIds
    .map((categoryId) => storefrontCategories.find((category) => category.id === categoryId && category.isActive))
    .filter((category): category is (typeof storefrontCategories)[number] => category !== undefined)
    .map((category) => ({
      ...category,
      href: getCategoryProductsHref(locale, category.id),
    }))

  return (
    <section className="py-8" aria-labelledby="hot-items-heading">
      <h2 id="hot-items-heading" className="mb-5 text-lg font-bold text-content-strong">
        {t('hotItemsTitle')}
      </h2>
      <div className="grid grid-cols-2 gap-x-6 gap-y-7 md:grid-cols-3 xl:grid-cols-6">
        {categories.map((category) => (
          <div key={category.id}>
            <a href={category.href} className="font-semibold text-content-strong hover:text-primary-green-strong">
              {getLocalizedStorefrontText(category.name, locale)}
            </a>
            <ul className="mt-3 space-y-2">
              {getGenresByCategoryId(category.id, locale).map((genre) => (
                <li key={genre.id}>
                  <a
                    href={genre.href}
                    className="text-sm leading-5 text-content hover:text-primary-green-strong focus-visible:ring-2 focus-visible:ring-primary-green-strong focus-visible:outline-none"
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
