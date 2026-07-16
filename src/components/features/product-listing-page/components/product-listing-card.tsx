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

  return (
    <a
      href={product.href}
      className="group flex flex-col h-full bg-surface rounded-md border border-neutral-200/60 p-2.5 transition-all hover:shadow-md hover:border-brand/40"
      data-testid={`product-card-${variant}`}
    >
      {/* Image Container */}
      <div className="relative aspect-square w-full bg-muted rounded overflow-hidden">
        <Image
          src={product.image}
          alt={product.imageAlt}
          fill
          sizes={
            isCompact
              ? '(max-width: 640px) 30vw, (max-width: 1024px) 20vw, 150px'
              : '(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 240px'
          }
          className="object-contain p-2.5 transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 pt-2.5">
        {/* Title */}
        <h3 className="text-foreground text-sm font-medium line-clamp-2 leading-tight min-h-[2.5rem] group-hover:text-brand transition-colors">
          {product.title}
        </h3>

        {/* Price */}
        <div className="mt-1 text-base font-bold text-red-700">
          {product.price}
        </div>

        {/* MOQ (Min. Order) */}
        <div className="mt-0.5 text-xs text-neutral-500">
          {product.moqLabel}
        </div>

        {/* Rating, Sold Count & Seller details (Grid Variant Only) */}
        {!isCompact && (
          <div className="mt-auto pt-2 border-t border-neutral-100 flex flex-col gap-1.5">
            {/* Rating and Sold Count */}
            {product.rating && (
              <div className="flex items-center gap-1.5 text-xs text-neutral-500">
                <div className="flex items-center">
                  <Star className="h-3 w-3 fill-amber-500 text-amber-500" aria-hidden="true" />
                  <span className="ml-0.5 font-medium text-neutral-700 dark:text-neutral-300">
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
              <div className="flex items-center gap-1 text-xs text-neutral-500">
                <span className="truncate font-medium">{product.seller.displayName}</span>
                {product.seller.isVerified && (
                  <ShieldCheck className="h-3.5 w-3.5 text-brand shrink-0" aria-hidden="true" />
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </a>
  )
}
