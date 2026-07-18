import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import {
  formatStorefrontPrice,
  getLocalizedStorefrontText,
  getSellerById,
} from '@/components/features/home-page/data/storefront-data'
import type { NavigableStorefrontProduct } from '@/components/features/home-page/types/home-page'

interface TrendingProductsProps {
  products: NavigableStorefrontProduct[]
}

export function TrendingProducts({ products }: TrendingProductsProps) {
  const locale = useLocale()
  const t = useTranslations('home')

  return (
    <section className="py-7" aria-labelledby="trending-heading">
      <h2 id="trending-heading" className="mb-6 text-2xl font-bold">
        {t('selectedForYou')}
      </h2>
      <div className="grid grid-cols-3 gap-x-4 gap-y-7 sm:grid-cols-4 lg:grid-cols-7">
        {products.slice(0, 14).map((product) => {
          const title = getLocalizedStorefrontText(product.title, locale)
          const seller = getSellerById(product.sellerId)

          const imageUrl = product.images[0]?.url ?? ''
          const isPlaceholder = imageUrl.includes('placehold.co')
          const imgClassName = isPlaceholder
            ? 'object-contain p-3 mix-blend-multiply transition-transform group-hover:scale-105'
            : 'object-cover transition-transform group-hover:scale-105'

          return (
            <a
              key={product.id}
              href={product.href}
              className="group flex min-w-0 flex-col items-center text-center"
            >
              <span className="bg-muted relative isolate aspect-square w-full max-w-[136px] overflow-hidden rounded-lg">
                <Image
                  src={imageUrl}
                  alt={title}
                  fill
                  sizes="(max-width: 640px) 28vw, (max-width: 1024px) 20vw, 136px"
                  className={imgClassName}
                />
              </span>
              <span className="group-hover:text-primary-green-strong mt-3 line-clamp-2 text-sm leading-5 transition-colors">
                {title}
              </span>
              <span className="mt-1 text-sm font-bold text-price">
                {formatStorefrontPrice(product, locale)}
              </span>
              {seller ? (
                <span className="mt-0.5 line-clamp-1 text-xs text-content-muted">
                  {seller.displayName}
                </span>
              ) : null}
            </a>
          )
        })}
      </div>
    </section>
  )
}
