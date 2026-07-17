import {
  getActiveProductBySlug,
  getCategoryById,
  getGenreById,
  getSellerById,
  getLocalizedStorefrontText,
  formatStorefrontPrice,
  getActiveStorefrontProducts,
} from '@/components/features/home-page/data/storefront-data'
import { storefrontSellers } from '@/components/features/home-page/data/storefront-mock.generated'
import { getProductUnit } from '@/components/features/product-listing-page/data/product-listing-data'
import type { StorefrontProduct } from '@/components/features/home-page/types/home-page'
import type { ProductListingCardViewModel } from '@/components/features/product-listing-page/types/product-listing-page'
import { getProductDetailHref } from '@/constants/routes'
import type {
  ProductDetailPageViewModel,
  ProductDetailSpecificationRow,
  ProductDetailSellerViewModel,
} from '../types/product-detail-page'

function toListingCardViewModel(p: StorefrontProduct, locale: string): ProductListingCardViewModel {
  const seller = storefrontSellers.find((s) => s.id === p.sellerId)
  const isVi = locale === 'vi'
  const isJa = locale === 'ja'

  const unit = getProductUnit(p, locale)
  const moqLabel = isVi
    ? `MOQ: ${p.purchase.minQuantity} ${unit}`
    : isJa
      ? `最小注文数: ${p.purchase.minQuantity} ${unit}`
      : `MOQ: ${p.purchase.minQuantity} ${unit}`

  return {
    id: p.id,
    title: getLocalizedStorefrontText(p.title, locale),
    image: p.images[0]?.url ?? '',
    imageAlt: getLocalizedStorefrontText(p.title, locale),
    price: formatStorefrontPrice(p, locale),
    minQuantity: p.purchase.minQuantity,
    moqLabel,
    rating: {
      average: p.rating.average,
      count: p.rating.count,
    },
    soldCount: p.soldCount,
    seller: seller
      ? {
          displayName: seller.displayName,
          isVerified: seller.isVerified,
        }
      : undefined,
    href: getProductDetailHref(locale, p.slug),
    categoryId: p.categoryId,
    genreId: p.genreId,
  }
}

export function resolveProductDetailPageViewModel(
  slug: string,
  locale: string,
): ProductDetailPageViewModel | undefined {
  const product = getActiveProductBySlug(slug, locale)
  if (!product) return undefined

  const isVi = locale === 'vi'
  const isJa = locale === 'ja'

  // 1. Breadcrumbs
  const breadcrumbs = [
    {
      label: isVi ? 'Trang chủ' : isJa ? 'ホーム' : 'Home',
      href: `/${locale}`,
    },
    {
      label: isVi ? 'Sản phẩm' : isJa ? '製品' : 'Products',
      href: `/${locale}/products`,
    },
    {
      label: getLocalizedStorefrontText(product.title, locale),
    },
  ]

  // 2. Gallery
  const gallery = product.images.map((img) => ({
    id: img.id,
    url: img.url,
    alt: img.alt || getLocalizedStorefrontText(product.title, locale),
  }))

  // 3. Prices & Discounts
  const price = formatStorefrontPrice(product, locale)
  let compareAtPrice: string | null = null
  if (product.price.compareAtAmount) {
    compareAtPrice = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: product.price.currency,
      maximumFractionDigits: 0,
    }).format(product.price.compareAtAmount)
  }

  // 4. Inventory
  const inventoryStatus = product.inventory.status
  let statusLabel = ''
  if (inventoryStatus === 'in_stock') {
    statusLabel = isVi ? 'Còn hàng' : isJa ? '在庫あり' : 'In stock'
  } else if (inventoryStatus === 'low_stock') {
    statusLabel = isVi ? 'Sắp hết hàng' : isJa ? '残りわずか' : 'Low stock'
  } else {
    statusLabel = isVi ? 'Hết hàng' : isJa ? '在庫切れ' : 'Out of stock'
  }

  // 5. Shipping
  const estimatedDays = product.shipping.estimatedDays
  let shippingLabel = ''
  if (product.shipping.isFree) {
    shippingLabel = isVi
      ? `Miễn phí vận chuyển · Dự kiến giao trong ${estimatedDays} ngày`
      : isJa
        ? `無料配送 · お届け予定: ${estimatedDays}日`
        : `Free Shipping · Estimated ${estimatedDays} days`
  } else {
    shippingLabel = isVi
      ? `Dự kiến giao trong ${estimatedDays} ngày`
      : isJa
        ? `お届け予定: ${estimatedDays}日`
        : `Estimated ${estimatedDays} days`
  }

  // 6. Specifications
  const specifications: ProductDetailSpecificationRow[] = [
    {
      label: isVi ? 'Mã sản phẩm (SKU)' : isJa ? '商品番号 (SKU)' : 'SKU',
      value: product.sku,
    },
  ]

  // Add attributes
  for (const [key, val] of Object.entries(product.attributes)) {
    const label = key.charAt(0).toUpperCase() + key.slice(1)
    specifications.push({ label, value: val })
  }

  // Add Category & Genre specs
  const category = getCategoryById(product.categoryId)
  const genre = getGenreById(product.genreId)
  if (category) {
    specifications.push({
      label: isVi ? 'Danh mục' : isJa ? 'カテゴリー' : 'Category',
      value: getLocalizedStorefrontText(category.name, locale),
    })
  }
  if (genre) {
    specifications.push({
      label: isVi ? 'Nhóm sản phẩm' : isJa ? 'ジャンル' : 'Genre',
      value: getLocalizedStorefrontText(genre.name, locale),
    })
  }

  // 7. Seller
  const seller = getSellerById(product.sellerId)
  let sellerVM: ProductDetailSellerViewModel
  if (seller) {
    const country =
      seller.location.countryCode === 'VN'
        ? isVi
          ? 'Việt Nam'
          : isJa
            ? 'ベトナム'
            : 'Vietnam'
        : seller.location.countryCode
    const sellerLocation = `${seller.location.province}, ${country}`

    sellerVM = {
      id: seller.id,
      displayName: seller.displayName,
      avatar: seller.avatar,
      location: sellerLocation,
      rating: seller.rating,
      reviewCount: seller.reviewCount,
      responseRate: seller.responseRate,
      yearsActive: seller.yearsActive,
      isVerified: seller.isVerified,
    }
  } else {
    sellerVM = {
      id: product.sellerId,
      displayName: 'Unknown Seller',
      avatar: '',
      location: 'N/A',
      rating: 0,
      reviewCount: 0,
      responseRate: 0,
      yearsActive: 0,
      isVerified: false,
    }
  }

  // 8. Related Products
  const otherActiveProducts = getActiveStorefrontProducts(locale).filter((p) => p.id !== product.id)

  const relatedCards = otherActiveProducts
    .map((p) => {
      let score = 0
      if (p.genreId === product.genreId) {
        score = 3
      } else if (p.categoryId === product.categoryId) {
        score = 2
      } else {
        score = 1
      }
      return { p, score }
    })
    .sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score
      }
      return a.p.id.localeCompare(b.p.id)
    })
    .slice(0, 6)
    .map(({ p }) => toListingCardViewModel(p, locale))

  return {
    id: product.id,
    slug: product.slug,
    sku: product.sku,
    title: getLocalizedStorefrontText(product.title, locale),
    shortDescription: getLocalizedStorefrontText(product.shortDescription, locale),
    breadcrumbs,
    gallery,
    price,
    compareAtPrice,
    discountPercent: product.price.discountPercent,
    rating: {
      average: product.rating.average,
      count: product.rating.count,
    },
    soldCount: product.soldCount,
    unit: getProductUnit(product, locale),
    purchase: {
      minQuantity: product.purchase.minQuantity,
      maxQuantity: product.purchase.maxQuantity,
      step: product.purchase.step,
    },
    inventory: {
      available: product.inventory.available,
      status: inventoryStatus,
      statusLabel,
    },
    shipping: {
      isFree: product.shipping.isFree,
      estimatedDays: product.shipping.estimatedDays,
      label: shippingLabel,
    },
    specifications,
    seller: sellerVM,
    relatedProducts: relatedCards,
  }
}
