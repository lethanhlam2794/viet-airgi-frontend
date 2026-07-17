import { notFound } from 'next/navigation'
import { resolveProductDetailPageViewModel } from '@/components/features/product-detail-page/data/product-detail-data'
import { ProductDetailPage } from '@/components/features/product-detail-page/product-detail-page'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  const viewModel = resolveProductDetailPageViewModel(slug, locale)

  if (!viewModel) {
    return {
      title: 'Product Not Found',
    }
  }

  return {
    title: `${viewModel.title} | Viet Agri Marketplace`,
    description: viewModel.shortDescription,
  }
}

export default async function ProductDetailRoutePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  const viewModel = resolveProductDetailPageViewModel(slug, locale)

  if (!viewModel) {
    notFound()
  }

  return <ProductDetailPage viewModel={viewModel} />
}
