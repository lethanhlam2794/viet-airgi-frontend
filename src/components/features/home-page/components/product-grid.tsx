import type { HomeProduct } from '@/components/features/home-page/types/home-page'
import { ProductTile } from '@/components/features/home-page/components/product-tile'

interface ProductGridProps {
  products: HomeProduct[]
  aspectRatio?: string
}

export function ProductGrid({ products, aspectRatio = '1' }: ProductGridProps) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
      {products.map((product) => (
        <ProductTile
          key={product.id}
          product={product}
          priority={false}
          aspectRatio={aspectRatio}
        />
      ))}
    </div>
  )
}
