import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { storefrontGenres } from '@/components/features/home-page/data/storefront-mock.generated'
import {
  createPlaceholderImageUrl,
  getLocalizedStorefrontText,
  resolveStorefrontProducts,
} from '@/components/features/home-page/data/storefront-data'
import type { PlaceholderTone } from '@/components/features/home-page/data/storefront-visual-config'

const SOLUTION_GROUPS: ReadonlyArray<{
  id: string
  titleKey: string
  descriptionKey: string
  productIds: readonly string[]
  tone: PlaceholderTone
}> = [
  {
    id: 'industry-hubs',
    titleKey: 'solutionIndustryTitle',
    descriptionKey: 'solutionIndustryDescription',
    productIds: ['prod-st25-rice-5kg', 'prod-arabica-coffee-500g', 'prod-dried-mango-250g'],
    tone: 'solution-industry',
  },
  {
    id: 'awards',
    titleKey: 'solutionAwardsTitle',
    descriptionKey: 'solutionAwardsDescription',
    productIds: ['prod-organic-cotton-tshirt', 'prod-kids-rain-jacket', 'prod-leather-backpack'],
    tone: 'solution-awards',
  },
  {
    id: 'customize',
    titleKey: 'solutionCustomizeTitle',
    descriptionKey: 'solutionCustomizeDescription',
    productIds: ['prod-smart-watch-s2', 'prod-bluetooth-speaker-mini', 'prod-monitor-24-fhd'],
    tone: 'solution-customize',
  },
  {
    id: 'smart-expo',
    titleKey: 'solutionExpoTitle',
    descriptionKey: 'solutionExpoDescription',
    productIds: [
      'prod-centrifugal-water-pump',
      'prod-industrial-electric-motor',
      'prod-blood-pressure-monitor',
    ],
    tone: 'solution-expo',
  },
]

export function SourcingSolutions() {
  const locale = useLocale()
  const t = useTranslations('home')
  const genresById = new Map(storefrontGenres.map((genre) => [genre.id, genre]))

  return (
    <section className="py-8" aria-labelledby="solutions-heading">
      <h2 id="solutions-heading" className="mb-5 text-center text-lg font-medium text-neutral-800">
        {t('sourcingSolutionsTitle')}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {SOLUTION_GROUPS.map((group) => {
          const products = resolveStorefrontProducts(group.productIds)
          const title = t(group.titleKey)

          return (
            <article key={group.id} className="border border-neutral-300 bg-white">
              <a href="#" className="group relative block h-[220px] overflow-hidden bg-neutral-300">
                <Image
                  src={createPlaceholderImageUrl(700, 440, title, group.tone)}
                  alt={t('solutionImageAlt', { title })}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <span className="block text-xl leading-tight font-bold">{title}</span>
                  <span className="mt-3 block text-sm leading-5 text-white/90">
                    {t(group.descriptionKey)}
                  </span>
                </span>
              </a>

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
                      href={product.href}
                      className="group flex min-w-0 flex-col items-center text-center focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none"
                    >
                      <span className="relative h-16 w-16 overflow-hidden rounded-full bg-neutral-100">
                        <Image
                          src={createPlaceholderImageUrl(128, 128, productTitle, 'product-thumb')}
                          alt={productTitle}
                          fill
                          sizes="64px"
                          className="object-cover transition-transform duration-200 group-hover:scale-105"
                        />
                      </span>
                      <span className="mt-2 line-clamp-2 text-xs leading-4 text-neutral-800">
                        {productTitle}
                      </span>
                      <span className="mt-1 line-clamp-1 text-[11px] text-neutral-500">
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
