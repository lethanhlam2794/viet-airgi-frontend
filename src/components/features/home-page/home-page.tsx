import { useMemo } from 'react'
import { homeProducts } from '@/components/features/home-page/data/home-products'
import { homeSectionConfig } from '@/components/features/home-page/data/home-section-config'
import { storefrontHomeSections } from '@/components/features/home-page/data/storefront-mock.generated'
import { resolveStorefrontProducts } from '@/components/features/home-page/data/storefront-data'
import { HeroMarketplace } from '@/components/features/home-page/components/hero-marketplace'
import { TrendingProducts } from '@/components/features/home-page/components/trending-products'
import { RecommendedProducts } from '@/components/features/home-page/components/recommended-products'
import { CategoryShowcase } from '@/components/features/home-page/components/category-showcase'
import { EasySourcing } from '@/components/features/home-page/components/easy-sourcing'
import { SecuredTradingBanner } from '@/components/features/home-page/components/secured-trading-banner'
import { SourcingSolutions } from '@/components/features/home-page/components/sourcing-solutions'
import { TradeShows } from '@/components/features/home-page/components/trade-shows'
import { HotItems } from '@/components/features/home-page/components/hot-items'
import type { HomeProduct, ShowcaseData } from '@/components/features/home-page/types/home-page'

function resolveProducts(ids: number[]): HomeProduct[] {
  return ids.map((id) => homeProducts.find((p) => p.id === id)).filter(Boolean) as HomeProduct[]
}

function resolveShowcase(featureId: number, gridIds: number[]): ShowcaseData {
  return {
    featureProduct: homeProducts.find((p) => p.id === featureId)!,
    gridProducts: resolveProducts(gridIds),
  }
}

export function HomePage() {
  const heroBenefits = useMemo(() => resolveProducts(homeSectionConfig.heroBenefits), [])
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
  const manufacturingShowcase = useMemo(
    () =>
      resolveShowcase(
        homeSectionConfig.manufacturingShowcase.featureId,
        homeSectionConfig.manufacturingShowcase.gridIds,
      ),
    [],
  )
  const consumerShowcase = useMemo(
    () =>
      resolveShowcase(
        homeSectionConfig.consumerShowcase.featureId,
        homeSectionConfig.consumerShowcase.gridIds,
      ),
    [],
  )
  const healthShowcase = useMemo(
    () =>
      resolveShowcase(
        homeSectionConfig.healthShowcase.featureId,
        homeSectionConfig.healthShowcase.gridIds,
      ),
    [],
  )
  return (
    <div className="storefront-container">
      <HeroMarketplace benefits={heroBenefits} recommendations={recommendationRail} />
      <TrendingProducts products={personalized} />
      <RecommendedProducts products={recommendedProducts} />
      <CategoryShowcase
        featureProduct={manufacturingShowcase.featureProduct}
        gridProducts={manufacturingShowcase.gridProducts}
        tint="#f0f9ff"
      />
      <CategoryShowcase
        featureProduct={consumerShowcase.featureProduct}
        gridProducts={consumerShowcase.gridProducts}
        tint="#f0fdf4"
      />
      <CategoryShowcase
        featureProduct={healthShowcase.featureProduct}
        gridProducts={healthShowcase.gridProducts}
        tint="#fdf2f8"
      />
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
