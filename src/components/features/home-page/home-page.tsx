import { useMemo } from 'react'
import { useLocale } from 'next-intl'
import { storefrontHomeSections } from '@/components/features/home-page/data/storefront-mock.generated'
import {
  getShowcases,
  resolveHeroBenefitProducts,
  resolveStorefrontProducts,
  toHomeProduct,
} from '@/components/features/home-page/data/storefront-data'
import { HeroMarketplace } from '@/components/features/home-page/components/hero-marketplace'
import { TrendingProducts } from '@/components/features/home-page/components/trending-products'
import { RecommendedProducts } from '@/components/features/home-page/components/recommended-products'
import { CategoryShowcase } from '@/components/features/home-page/components/category-showcase'
import { EasySourcing } from '@/components/features/home-page/components/easy-sourcing'
import { SecuredTradingBanner } from '@/components/features/home-page/components/secured-trading-banner'
import { SourcingSolutions } from '@/components/features/home-page/components/sourcing-solutions'
import { TradeShows } from '@/components/features/home-page/components/trade-shows'
import { HotItems } from '@/components/features/home-page/components/hot-items'
import type { HomeProduct } from '@/components/features/home-page/types/home-page'

export function HomePage() {
  const locale = useLocale()

  const heroBenefits = useMemo(() => resolveHeroBenefitProducts(locale), [locale])
  const personalized = useMemo(
    () => resolveStorefrontProducts(storefrontHomeSections.selectedForYou.productIds),
    [],
  )
  const recommendedProducts = useMemo(
    () => resolveStorefrontProducts(storefrontHomeSections.recommendedProducts.productIds),
    [],
  )
  const recommendationRail = useMemo(
    () => resolveStorefrontProducts(storefrontHomeSections.recommendationRail.productIds),
    [],
  )
  const showcases = useMemo(() => {
    return getShowcases().map((sc) => {
      const featureProduct = storefrontHomeSections.showcases?.[0]
        ? resolveStorefrontProducts([sc.featureProductId])[0]
        : undefined
      const gridProducts = resolveStorefrontProducts(sc.productIds)
      return {
        featureProduct: featureProduct
          ? toHomeProduct(featureProduct, locale)
          : ({ id: 'placeholder', title: '', image: '', href: '#' } as HomeProduct),
        gridProducts: gridProducts.map((p) => toHomeProduct(p, locale)),
        tint: sc.tint === 'tint-amber'
          ? '#fef3c7'
          : sc.tint === 'tint-green'
            ? '#f0fdf4'
            : '#f0f9ff',
        categoryId: sc.categoryId,
        id: sc.id,
      }
    })
  }, [locale])

  return (
    <div className="storefront-container">
      <HeroMarketplace benefits={heroBenefits} recommendations={recommendationRail} />
      <TrendingProducts products={personalized} />
      <RecommendedProducts products={recommendedProducts} />
      {showcases.map((sc) => (
        <CategoryShowcase
          key={sc.id}
          featureProduct={sc.featureProduct}
          gridProducts={sc.gridProducts}
          tint={sc.tint}
        />
      ))}
      <div className="relative isolate pb-4">
        <div
          className="absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 bg-neutral-100"
          aria-hidden="true"
        />
        <EasySourcing />
        <SecuredTradingBanner />
        <SourcingSolutions />
        <TradeShows />
        <HotItems />
      </div>
    </div>
  )
}
