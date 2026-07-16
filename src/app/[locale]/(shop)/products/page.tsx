import { ProductListingPage } from '@/components/features/product-listing-page/product-listing-page'
import { resolveProductListingViewModel } from '@/components/features/product-listing-page/data/product-listing-data'

export default async function ProductsRoutePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ genre?: string; category?: string }>
}) {
  const { locale } = await params
  const { genre, category } = await searchParams

  const viewModel = resolveProductListingViewModel(
    { genreId: genre, categoryId: category },
    locale,
  )

  return <ProductListingPage viewModel={viewModel} />
}
