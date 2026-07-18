import { useTranslations } from 'next-intl'
import { CategorySidebar } from '@/components/features/home-page/components/category-sidebar'
import { HomeBannerCarousel } from '@/components/features/home-page/components/home-banner-carousel'
import { ServiceHighlights } from '@/components/features/home-page/components/service-highlights'
import { RecommendationRail } from '@/components/features/home-page/components/recommendation-rail'
import type {
  HomeProduct,
  NavigableStorefrontProduct,
} from '@/components/features/home-page/types/home-page'

interface HeroMarketplaceProps {
  benefits: HomeProduct[]
  recommendations: NavigableStorefrontProduct[]
}

export function HeroMarketplace({ benefits, recommendations }: HeroMarketplaceProps) {
  const t = useTranslations('home')

  return (
    <section className="py-5" aria-labelledby="hero-heading">
      <h1 id="hero-heading" className="sr-only">
        {t('marketplaceTitle')}
      </h1>

      <div className="marketplace-hero-grid">
        <CategorySidebar />

        <div className="min-w-0">
          <HomeBannerCarousel />

          <ServiceHighlights products={benefits} />
        </div>

        <RecommendationRail recommendations={recommendations} />
      </div>
    </section>
  )
}
