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
        className="flex flex-wrap items-center gap-1.5 text-xs text-content-muted"
      >
        {viewModel.breadcrumbs.map((crumb, idx) => {
          const isLast = idx === viewModel.breadcrumbs.length - 1
          return (
            <div key={idx} className="flex items-center gap-1.5">
              {idx > 0 && <ChevronRight className="h-3 w-3 text-content-subtle" aria-hidden="true" />}
              {crumb.href && !isLast ? (
                <Link
                  href={crumb.href}
                  className="hover:text-primary-green-strong focus-visible:ring-primary-green-strong rounded transition-colors focus:outline-none focus-visible:ring-1"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span
                  className={isLast ? 'font-medium text-content-strong dark:text-content' : ''}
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
            <h1 className="text-2xl leading-tight font-bold text-content-strong sm:text-3xl dark:text-content-strong">
              {viewModel.title}
            </h1>

            {/* Ratings & Sold Count */}
            <div className="flex flex-wrap items-center gap-3 text-sm text-content-muted">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-rating text-rating" aria-hidden="true" />
                <span className="font-bold text-content-strong dark:text-content">
                  {viewModel.rating.average.toFixed(1)}
                </span>
                <span>({t('ratingCount', { count: viewModel.rating.count })})</span>
              </div>
              <span>·</span>
              <span>{t('soldCount', { count: viewModel.soldCount })}</span>
            </div>
          </div>

          <hr className="border-border/60 dark:border-border/40" />

          {/* Pricing Block */}
          <div className="flex flex-col gap-1 rounded-lg border border-outline-subtle bg-surface-subtle/50 p-4 dark:border-border/30 dark:bg-surface-muted/20">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold text-price">
                {viewModel.price}
              </span>
              <span className="text-sm text-content-muted">/ {viewModel.unit}</span>
            </div>

            {viewModel.compareAtPrice && (
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="text-content-muted line-through dark:text-content-muted">
                  {viewModel.compareAtPrice}
                </span>
                <span className="rounded border border-primary-green-border bg-primary-green-soft px-1.5 py-0.5 text-xs font-bold text-primary-green-active dark:border-primary-green-active/40 dark:bg-primary-green-deep/20 dark:text-primary-green-active">
                  {t('discountPercent', { percent: viewModel.discountPercent })}
                </span>
              </div>
            )}
          </div>

          {/* Short Description */}
          <div className="text-sm leading-relaxed text-content dark:text-content">
            {viewModel.shortDescription}
          </div>

          {/* Purchase Panel Controls */}
          <ProductPurchasePanel
            productId={viewModel.id}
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
        <section className="mt-8 flex flex-col gap-6 border-t border-border/60 pt-8 dark:border-border/40">
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5 fill-favorite text-favorite" aria-hidden="true" />
            <h2 className="text-xl font-bold text-content-strong dark:text-content-strong">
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
