import { Suspense } from 'react'
import { ProductListingPage } from '@/components/features/product-listing-page/product-listing-page'

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="storefront-container py-12 text-center text-neutral-500">Loading...</div>}>
      <ProductListingPage />
    </Suspense>
  )
}
