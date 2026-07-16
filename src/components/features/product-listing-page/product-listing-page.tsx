'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { useMemo } from 'react'
import { resolveProductListingPageViewModel } from './data/product-listing-data'
import { ProductListingHero } from './components/product-listing-hero'
import { ProductInsightPanel } from './components/product-insight-panel'
import { ProductListingCard } from './components/product-listing-card'
import {
  getLocalizedStorefrontText,
  getActiveSortedCategories,
} from '@/components/features/home-page/data/storefront-data'
import { storefrontGenres } from '@/components/features/home-page/data/storefront-mock.generated'

export function ProductListingPage() {
  const locale = useLocale()
  const t = useTranslations('productListing')
  const searchParams = useSearchParams()

  const categoryId = searchParams?.get('category') ?? null
  const genreId = searchParams?.get('genre') ?? null

  const vm = useMemo(() => {
    return resolveProductListingPageViewModel(locale, (key, values) => t(key, values))
  }, [locale, t])

  const filteredProducts = useMemo(() => {
    return vm.allProducts.filter((product) => {
      if (categoryId && product.categoryId !== categoryId) return false
      if (genreId && product.genreId !== genreId) return false
      return true
    })
  }, [vm.allProducts, categoryId, genreId])

  const headingText = useMemo(() => {
    if (genreId) {
      const genre = storefrontGenres.find((g) => g.id === genreId)
      if (genre) {
        return getLocalizedStorefrontText(genre.name, locale)
      }
    }
    if (categoryId) {
      const category = getActiveSortedCategories().find((c) => c.id === categoryId)
      if (category) {
        return getLocalizedStorefrontText(category.name, locale)
      }
    }
    return t('youMayLike')
  }, [categoryId, genreId, locale, t])

  const noProductsMsg = useMemo(() => {
    if (locale === 'vi') return 'Không tìm thấy sản phẩm nào thuộc danh mục này.'
    if (locale === 'ja') return 'このカテゴリーに該当する製品が見つかりませんでした。'
    return 'No products found in this category.'
  }, [locale])

  const isFiltered = categoryId || genreId

  return (
    <div className="storefront-container pb-12">
      {/* Breadcrumbs */}
      <nav className="flex py-3 text-xs text-neutral-500" aria-label="Breadcrumb">
        <ol className="inline-flex items-center space-x-1.5 md:space-x-2">
          <li className="inline-flex items-center">
            <a href={`/${locale}`} className="hover:text-brand transition-colors">
              {t('breadcrumbHome')}
            </a>
          </li>
          <li aria-hidden="true" className="text-neutral-400">
            /
          </li>
          <li aria-current="page" className="font-medium text-neutral-800 dark:text-neutral-300">
            {t('breadcrumbCurrent')}
          </li>
        </ol>
      </nav>

      {/* Hero Banner */}
      {!isFiltered && <ProductListingHero hero={vm.hero} />}

      {/* Curated 4 Panels (2x2 Grid) */}
      {!isFiltered && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {vm.panels.map((panel) => (
            <ProductInsightPanel key={panel.id} panel={panel} />
          ))}
        </div>
      )}

      {/* Main Catalog Grid Heading */}
      <h2 className="text-2xl font-extrabold text-neutral-900 dark:text-neutral-50 mb-6 pb-2 border-b border-neutral-100 dark:border-neutral-800/40">
        {headingText}
      </h2>

      {/* Main Catalog Grid */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-12 text-neutral-500">
          {noProductsMsg}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-5">
          {filteredProducts.map((product) => (
            <ProductListingCard key={product.id} product={product} variant="grid" />
          ))}
        </div>
      )}
    </div>
  )
}
