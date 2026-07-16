import type { ProductInsightPanelViewModel } from '../types/product-listing-page'
import { ProductListingCard } from './product-listing-card'
import { Heart, Award, Sprout, TrendingUp } from 'lucide-react'

interface ProductInsightPanelProps {
  panel: ProductInsightPanelViewModel
}

const getPanelIcon = (id: string) => {
  switch (id) {
    case 'buyer-interest':
      return <Heart className="h-5 w-5 text-red-500 fill-red-500" />
    case 'best-selling':
      return <Award className="h-5 w-5 text-amber-500" />
    case 'highlighted-arrivals':
      return <Sprout className="h-5 w-5 text-green-500" />
    case 'weekly-trends':
      return <TrendingUp className="h-5 w-5 text-blue-500" />
    default:
      return null
  }
}

export function ProductInsightPanel({ panel }: ProductInsightPanelProps) {
  return (
    <section
      className="bg-neutral-50/30 dark:bg-neutral-900/10 rounded-xl border border-neutral-200/50 dark:border-neutral-800/40 p-4 sm:p-5 flex flex-col h-full"
      aria-labelledby={`panel-heading-${panel.id}`}
    >
      <div className="flex items-center gap-2 mb-4">
        {getPanelIcon(panel.id)}
        <h2
          id={`panel-heading-${panel.id}`}
          className="text-lg font-bold text-neutral-800 dark:text-neutral-255"
        >
          {panel.title}
        </h2>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3 flex-1">
        {panel.products.map((product) => (
          <ProductListingCard key={product.id} product={product} variant="compact" />
        ))}
      </div>
    </section>
  )
}
