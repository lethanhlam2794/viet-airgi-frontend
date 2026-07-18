import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { Star, ShieldCheck } from 'lucide-react'
import type { ProductListingCardViewModel } from '../types/product-listing-page'

interface ProductListingCardProps {
  product: ProductListingCardViewModel
  variant: 'compact' | 'grid'
}

export function ProductListingCard({ product, variant }: ProductListingCardProps) {
  const t = useTranslations('productListing')
  const isCompact = variant === 'compact'
  const isPlaceholder = product.image.includes('placehold.co')
  const imgClassName = isPlaceholder
    ? 'object-contain p-2.5 transition-transform duration-300 group-hover:scale-105'
    : 'object-cover transition-transform duration-300 group-hover:scale-105'

  return (
    <a
      href={product.href}
      className="group bg-surface hover:border-primary-green-strong/40 flex h-full flex-col rounded-md border border-border/60 p-2.5 transition-all hover:shadow-md"
      data-testid={`product-card-${variant}`}
    >
      {/* Image Container */}
      <div className="bg-muted relative aspect-square w-full overflow-hidden rounded">
        <Image
          src={product.image}
          alt={product.imageAlt}
          fill
          sizes={
            isCompact
              ? '(max-width: 640px) 30vw, (max-width: 1024px) 20vw, 150px'
              : '(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 240px'
          }
          className={imgClassName}
        />
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col pt-2.5">
        {/* Title */}
        <h3 className="text-foreground group-hover:text-primary-green-strong line-clamp-2 min-h-[2.5rem] text-sm leading-tight font-medium transition-colors">
          {product.title}
        </h3>

        {/* Price */}
        <div className="mt-1 text-base font-bold text-price">{product.price}</div>

        {/* MOQ (Min. Order) */}
        <div className="mt-0.5 text-xs text-content-muted">{product.moqLabel}</div>

        {/* Rating, Sold Count & Seller details (Grid Variant Only) */}
        {!isCompact && (
          <div className="mt-auto flex flex-col gap-1.5 border-t border-outline-subtle pt-2">
            {/* Rating and Sold Count */}
            {product.rating && (
              <div className="flex items-center gap-1.5 text-xs text-content-muted">
                <div className="flex items-center">
                  <Star className="h-3 w-3 fill-rating text-rating" aria-hidden="true" />
                  <span className="ml-0.5 font-medium text-content dark:text-content">
                    {product.rating.average.toFixed(1)}
                  </span>
                </div>
                {product.soldCount !== undefined && (
                  <>
                    <span>·</span>
                    <span>{t('soldCount', { count: product.soldCount })}</span>
                  </>
                )}
              </div>
            )}

            {/* Seller Info */}
            {product.seller && (
              <div className="flex items-center gap-1 text-xs text-content-muted">
                <span className="truncate font-medium">{product.seller.displayName}</span>
                {product.seller.isVerified && (
                  <ShieldCheck className="text-primary-green-strong h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </a>
  )
}
