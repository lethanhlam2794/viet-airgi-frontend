import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { Star } from 'lucide-react'
import {
  formatStorefrontPrice,
  getLocalizedStorefrontText,
  getSellerById,
} from '@/components/features/home-page/data/storefront-data'
import type { NavigableStorefrontProduct } from '@/components/features/home-page/types/home-page'

interface RecommendedProductsProps {
  products: NavigableStorefrontProduct[]
}

export function RecommendedProducts({ products }: RecommendedProductsProps) {
  const locale = useLocale()
  const t = useTranslations('home')

  return (
    <section className="pt-2 pb-8" aria-labelledby="recommended-products-heading">
      <h2 id="recommended-products-heading" className="mb-6 text-2xl font-bold">
        {t('recommendedProducts')}
      </h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
        {products.slice(0, 5).map((product) => {
          const title = getLocalizedStorefrontText(product.title, locale)
          const seller = getSellerById(product.sellerId)

          const imageUrl = product.images[0]?.url ?? ''
          const isPlaceholder = imageUrl.includes('placehold.co')
          const imgClassName = isPlaceholder
            ? 'object-contain p-3 transition-transform group-hover:scale-105'
            : 'object-cover transition-transform group-hover:scale-105'

          return (
            <a key={product.id} href={product.href} className="group min-w-0">
              <span className="bg-muted relative block aspect-square overflow-hidden rounded-md">
                <Image
                  src={imageUrl}
                  alt={title}
                  fill
                  sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 272px"
                  className={imgClassName}
                />
              </span>
              <span className="group-hover:text-primary-green-strong mt-3 line-clamp-2 block text-sm leading-5 transition-colors">
                {title}
              </span>
              <span className="mt-1 block text-base font-bold text-price">
                {formatStorefrontPrice(product, locale)}
              </span>
              <span className="mt-1 flex items-center gap-1 text-xs text-content-muted">
                <Star className="h-3.5 w-3.5 fill-rating text-rating" aria-hidden="true" />
                <span>{product.rating.average.toFixed(1)}</span>
                <span>·</span>
                <span>{t('soldCount', { count: product.soldCount.toLocaleString(locale) })}</span>
              </span>
              {seller ? (
                <span className="mt-1 line-clamp-1 block text-xs text-content-muted">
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
