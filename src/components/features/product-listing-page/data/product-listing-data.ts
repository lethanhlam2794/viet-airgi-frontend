import type { StorefrontProduct } from '@/components/features/home-page/types/home-page'
import {
  getActiveStorefrontProducts,
  getLocalizedStorefrontText,
  getSellerById,
  formatStorefrontPrice,
  resolveStorefrontProducts,
} from '@/components/features/home-page/data/storefront-data'
import type {
  ProductListingCardViewModel,
  ProductListingPageViewModel,
} from '../types/product-listing-page'
import {
  HERO_COLLAGE_PRODUCT_IDS,
  PRODUCT_LISTING_PANELS,
} from './product-listing-config'

export function mapProductToCardViewModel(
  product: StorefrontProduct,
  locale: string,
  t: (key: string, options?: Record<string, string | number | Date>) => string,
): ProductListingCardViewModel {
  const seller = getSellerById(product.sellerId)
  return {
    id: product.id,
    title: getLocalizedStorefrontText(product.title, locale),
    image: product.images[0]?.url ?? '',
    imageAlt: product.images[0]?.alt ?? getLocalizedStorefrontText(product.title, locale),
    price: formatStorefrontPrice(product, locale),
    minQuantity: product.purchase.minQuantity,
    moqLabel: t('moqLabel', { count: product.purchase.minQuantity }),
    rating: {
      average: product.rating.average,
      count: product.rating.count,
    },
    soldCount: product.soldCount,
    seller: seller
      ? {
          displayName: seller.displayName,
          isVerified: seller.isVerified,
        }
      : undefined,
    href: '#',
    categoryId: product.categoryId,
    genreId: product.genreId,
  }
}

export function resolveProductListingPageViewModel(
  locale: string,
  t: (key: string, options?: Record<string, string | number | Date>) => string,
): ProductListingPageViewModel {
  // Resolve hero benefits / collage images
  const heroProducts = resolveStorefrontProducts(HERO_COLLAGE_PRODUCT_IDS)
  const heroImages = heroProducts
    .filter((p) => p.status === 'active')
    .map((p) => p.images[0]?.url ?? '')

  // Resolve curated panels
  const panels = PRODUCT_LISTING_PANELS.map((panel) => {
    const products = resolveStorefrontProducts(panel.productIds)
      .filter((p) => p.status === 'active')
      .map((product) => mapProductToCardViewModel(product, locale, t))

    return {
      id: panel.id,
      title: t(panel.titleKey),
      products,
    }
  })

  // Resolve all active products for main grid
  const allActiveProducts = getActiveStorefrontProducts().map((product) =>
    mapProductToCardViewModel(product, locale, t),
  )

  return {
    hero: {
      title: t('heroTitle'),
      description: t('heroDescription'),
      ctaText: t('heroCta'),
      images: heroImages,
    },
    panels,
    allProducts: allActiveProducts,
  }
}
