import type { ProductInsightPanelViewModel } from '../types/product-listing-page'
import { ProductListingCard } from './product-listing-card'
import { Heart, Award, Sprout, TrendingUp } from 'lucide-react'

interface ProductInsightPanelProps {
  panel: ProductInsightPanelViewModel
}

const getPanelIcon = (id: string) => {
  switch (id) {
    case 'buyer-interest':
      return <Heart className="h-5 w-5 fill-favorite text-favorite" />
    case 'best-selling':
      return <Award className="h-5 w-5 text-rating" />
    case 'highlighted-arrivals':
      return <Sprout className="h-5 w-5 text-primary-green" />
    case 'weekly-trends':
      return <TrendingUp className="h-5 w-5 text-info" />
    default:
      return null
  }
}

export function ProductInsightPanel({ panel }: ProductInsightPanelProps) {
  return (
    <section
      className="flex h-full flex-col rounded-xl border border-border/50 bg-surface-subtle/30 p-4 sm:p-5 dark:border-border/40 dark:bg-surface-subtle/10"
      aria-labelledby={`panel-heading-${panel.id}`}
    >
      <div className="mb-4 flex items-center gap-2">
        {getPanelIcon(panel.id)}
        <h2
          id={`panel-heading-${panel.id}`}
          className="dark:text-content-strong text-lg font-bold text-content-strong"
        >
          {panel.title}
        </h2>
      </div>

      <div className="grid flex-1 grid-cols-3 gap-2 sm:gap-3">
        {panel.products.map((product) => (
          <ProductListingCard key={product.id} product={product} variant="compact" />
        ))}
      </div>
    </section>
  )
}
