import { useTranslations } from 'next-intl'
import { Star, Heart, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import type { ProductDetailPageViewModel } from './types/product-detail-page'
import { ProductMediaGallery } from './components/product-media-gallery'
import { ProductPurchasePanel } from './components/product-purchase-panel'
import { ProductDetailSections } from './components/product-detail-sections'
import { ProductListingCard } from '@/components/features/product-listing-page/components/product-listing-card'

interface ProductDetailPageProps {
  viewModel: ProductDetailPageViewModel
}

export function ProductDetailPage({ viewModel }: ProductDetailPageProps) {
  const t = useTranslations('productDetail')

  return (
    <article className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:gap-8 sm:py-8">
      {/* Breadcrumbs navigation */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-500"
      >
        {viewModel.breadcrumbs.map((crumb, idx) => {
          const isLast = idx === viewModel.breadcrumbs.length - 1
          return (
            <div key={idx} className="flex items-center gap-1.5">
              {idx > 0 && <ChevronRight className="h-3 w-3 text-neutral-400" aria-hidden="true" />}
              {crumb.href && !isLast ? (
                <Link
                  href={crumb.href}
                  className="hover:text-brand focus-visible:ring-brand rounded transition-colors focus:outline-none focus-visible:ring-1"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span
                  className={isLast ? 'font-medium text-neutral-800 dark:text-neutral-200' : ''}
                  aria-current={isLast ? 'page' : undefined}
                >
                  {crumb.label}
                </span>
              )}
            </div>
          )
        })}
      </nav>

      {/* Top Product Section (Desktop: 2 columns, Mobile: 1 column) */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Gallery column (approx 42% on desktop) */}
        <div className="w-full lg:col-span-5">
          <ProductMediaGallery images={viewModel.gallery} />
        </div>

        {/* Purchase & Summary Column (approx 58% on desktop) */}
        <div className="flex w-full flex-col gap-5 lg:col-span-7">
          {/* Main Info */}
          <div className="flex flex-col gap-2.5">
            <h1 className="text-2xl leading-tight font-bold text-neutral-900 sm:text-3xl dark:text-neutral-50">
              {viewModel.title}
            </h1>

            {/* Ratings & Sold Count */}
            <div className="flex flex-wrap items-center gap-3 text-sm text-neutral-500">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-amber-500 text-amber-500" aria-hidden="true" />
                <span className="font-bold text-neutral-800 dark:text-neutral-200">
                  {viewModel.rating.average.toFixed(1)}
                </span>
                <span>({t('ratingCount', { count: viewModel.rating.count })})</span>
              </div>
              <span>·</span>
              <span>{t('soldCount', { count: viewModel.soldCount })}</span>
            </div>
          </div>

          <hr className="border-neutral-200/60 dark:border-neutral-800/40" />

          {/* Pricing Block */}
          <div className="flex flex-col gap-1 rounded-lg border border-neutral-100 bg-neutral-50/50 p-4 dark:border-neutral-800/30 dark:bg-neutral-800/20">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold text-red-700 dark:text-red-500">
                {viewModel.price}
              </span>
              <span className="text-sm text-neutral-500">/ {viewModel.unit}</span>
            </div>

            {viewModel.compareAtPrice && (
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="text-neutral-500 line-through dark:text-neutral-400">
                  {viewModel.compareAtPrice}
                </span>
                <span className="rounded border border-red-200 bg-red-50 px-1.5 py-0.5 text-xs font-bold text-red-700 dark:border-red-800/40 dark:bg-red-950/20 dark:text-red-400">
                  {t('discountPercent', { percent: viewModel.discountPercent })}
                </span>
              </div>
            )}
          </div>

          {/* Short Description */}
          <div className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
            {viewModel.shortDescription}
          </div>

          {/* Purchase Panel Controls */}
          <ProductPurchasePanel
            purchase={viewModel.purchase}
            inventory={viewModel.inventory}
            shipping={viewModel.shipping}
            unit={viewModel.unit}
          />
        </div>
      </div>

      {/* Description & Specifications & Supplier Profile */}
      <div className="mt-4">
        <ProductDetailSections
          description={viewModel.shortDescription}
          specifications={viewModel.specifications}
          seller={viewModel.seller}
          unit={viewModel.unit}
        />
      </div>

      {/* Related Products Section */}
      {viewModel.relatedProducts.length > 0 && (
        <section className="mt-8 flex flex-col gap-6 border-t border-neutral-200/60 pt-8 dark:border-neutral-800/40">
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5 fill-red-500 text-red-500" aria-hidden="true" />
            <h2 className="text-xl font-bold text-neutral-800 dark:text-neutral-50">
              {t('youMayAlsoLike')}
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {viewModel.relatedProducts.map((product) => (
              <ProductListingCard key={product.id} product={product} variant="grid" />
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
