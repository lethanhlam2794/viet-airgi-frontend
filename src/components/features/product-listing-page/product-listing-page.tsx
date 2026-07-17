import { useTranslations } from 'next-intl'
import { Heart } from 'lucide-react'
import type {
  ProductListingViewModel,
  ProductListingProduct,
} from '@/components/features/product-listing-page/data/product-listing-data'
import type {
  ProductListingCardViewModel,
  ProductListingHeroViewModel,
} from './types/product-listing-page'
import { ProductListingHero } from './components/product-listing-hero'
import { ProductInsightPanel } from './components/product-insight-panel'
import { ProductListingCard } from './components/product-listing-card'

interface ProductListingPageProps {
  viewModel: ProductListingViewModel
}

export function ProductListingPage({ viewModel }: ProductListingPageProps) {
  const t = useTranslations('productListing')

  if (
    viewModel.emptyReason === 'genre_not_found' ||
    viewModel.emptyReason === 'category_not_found'
  ) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="text-center">
          <h1 className="text-foreground text-2xl font-bold">
            {viewModel.emptyReason === 'genre_not_found' ? 'Genre not found' : 'Category not found'}
          </h1>
          <p className="text-subdued-text mt-2">The requested product group is not available.</p>
        </div>
      </section>
    )
  }

  const mapToCardProduct = (p: ProductListingProduct): ProductListingCardViewModel => {
    return {
      id: p.id,
      title: p.title,
      image: p.image,
      imageAlt: p.title,
      price: p.priceFormatted,
      minQuantity: p.minQuantity,
      moqLabel: t('moqLabel', { count: `${p.minQuantity} ${p.unit}` }),
      rating: {
        average: p.ratingAverage,
        count: p.ratingCount,
      },
      soldCount: p.soldCount,
      href: p.href,
      genreId: p.genreId,
    }
  }

  const hero: ProductListingHeroViewModel = {
    title: viewModel.genreName || viewModel.categoryName || t('pageTitle'),
    description: viewModel.description || t('heroDescription'),
    ctaText: t('heroCta'),
    images: viewModel.products.slice(0, 4).map((p) => p.image),
  }

  const panels = [
    {
      id: 'buyer-interest',
      title: t('buyerInterest'),
      products: viewModel.trendingProducts.map(mapToCardProduct),
    },
    {
      id: 'best-selling',
      title: t('bestSelling'),
      products: viewModel.bestSellingProducts.map(mapToCardProduct),
    },
    {
      id: 'highlighted-arrivals',
      title: t('highlightedArrivals'),
      products: viewModel.newArrivalProducts.map(mapToCardProduct),
    },
    {
      id: 'weekly-trends',
      title: t('weeklyTrends'),
      products: viewModel.growthProducts.map(mapToCardProduct),
    },
  ]

  return (
    <section className="mx-auto max-w-7xl px-4 py-8">
      {/* Banner */}
      <ProductListingHero hero={hero} />

      {/* Featured Sections (2x2 Grid) */}
      {viewModel.products.length > 0 && (
        <div className="mb-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          {panels.map((panel) => (
            <ProductInsightPanel key={panel.id} panel={panel} />
          ))}
        </div>
      )}

      {/* You May Like Section */}
      <div>
        <div className="mb-6 flex items-center gap-2 border-b border-neutral-200/60 pb-2 dark:border-neutral-800/40">
          <Heart className="h-5 w-5 fill-red-500 text-red-500" />
          <h2 className="text-xl font-bold text-neutral-800 dark:text-neutral-50">
            {t('youMayLike')}
          </h2>
        </div>

        {viewModel.products.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-subdued-text">No products found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {viewModel.products.map((product) => (
              <ProductListingCard
                key={product.id}
                product={mapToCardProduct(product)}
                variant="grid"
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
