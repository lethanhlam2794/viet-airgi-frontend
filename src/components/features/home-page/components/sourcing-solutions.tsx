import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { storefrontGenres } from '@/components/features/home-page/data/storefront-mock.generated'
import {
  createPlaceholderImageUrl,
  getLocalizedStorefrontText,
  getSourcingSolutionGroups,
  resolveStorefrontProducts,
} from '@/components/features/home-page/data/storefront-data'
import type { PlaceholderTone } from '@/components/features/home-page/data/storefront-visual-config'
import { getProductDetailHref } from '@/constants/routes'

export function SourcingSolutions() {
  const locale = useLocale()
  const t = useTranslations('home')
  const genresById = new Map(storefrontGenres.map((genre) => [genre.id, genre]))
  const solutionGroups = getSourcingSolutionGroups()

  return (
    <section className="py-8" aria-labelledby="solutions-heading">
      <h2 id="solutions-heading" className="mb-5 text-center text-lg font-medium text-content-strong">
        {t('sourcingSolutionsTitle')}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {solutionGroups.map((group) => {
          const products = resolveStorefrontProducts(group.productIds, locale)
          const title = t(group.titleKey)

          return (
            <article key={group.id} className="border border-outline-strong bg-surface">
              <div className="group relative block h-[220px] overflow-hidden bg-surface-disabled">
                <Image
                  src={createPlaceholderImageUrl(700, 440, title, group.tone as PlaceholderTone)}
                  alt={t('solutionImageAlt', { title })}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-6 text-on-color">
                  <span className="block text-xl leading-tight font-bold">{title}</span>
                  <span className="mt-3 block text-sm leading-5 text-on-color/90">
                    {t(group.descriptionKey)}
                  </span>
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 px-3 py-4">
                {products.map((product) => {
                  const productTitle = getLocalizedStorefrontText(product.title, locale)
                  const genre = genresById.get(product.genreId)
                  const genreName = genre
                    ? getLocalizedStorefrontText(genre.name, locale)
                    : productTitle

                  return (
                    <a
                      key={product.id}
                      href={getProductDetailHref(locale, product.slug)}
                      className="group flex min-w-0 flex-col items-center text-center focus-visible:ring-2 focus-visible:ring-primary-green-strong focus-visible:outline-none"
                    >
                      <span className="relative h-16 w-16 overflow-hidden rounded-full bg-surface-muted">
                        <Image
                          src={createPlaceholderImageUrl(128, 128, productTitle, 'product-thumb')}
                          alt={productTitle}
                          fill
                          sizes="64px"
                          className="object-cover transition-transform duration-200 group-hover:scale-105"
                        />
                      </span>
                      <span className="mt-2 line-clamp-2 text-xs leading-4 text-content-strong">
                        {productTitle}
                      </span>
                      <span className="mt-1 line-clamp-1 text-[11px] text-content-muted">
                        {genreName}
                      </span>
                    </a>
                  )
                })}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
