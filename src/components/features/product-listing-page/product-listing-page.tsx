import Image from 'next/image'
import type { ProductListingViewModel } from '@/components/features/product-listing-page/data/product-listing-data'

interface ProductListingPageProps {
  viewModel: ProductListingViewModel
}

export function ProductListingPage({ viewModel }: ProductListingPageProps) {
  if (viewModel.emptyReason === 'genre_not_found' || viewModel.emptyReason === 'category_not_found') {
    return (
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="text-center">
          <h1 className="text-foreground text-2xl font-bold">
            {viewModel.emptyReason === 'genre_not_found' ? 'Genre not found' : 'Category not found'}
          </h1>
          <p className="text-subdued-text mt-2">The requested product group is not available.</p>
        </div>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-8">
      {viewModel.genreName && (
        <h1 className="text-foreground mb-6 text-xl font-bold">{viewModel.genreName}</h1>
      )}

      {viewModel.products.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-subdued-text">No products found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {viewModel.products.map((product) => (
            <a
              key={product.id}
              href={product.href}
              className="group bg-surface flex min-w-0 flex-col"
            >
              <div className="bg-muted relative w-full overflow-hidden rounded-md" style={{ aspectRatio: '1' }}>
                <Image
                  src={product.image}
                  alt=""
                  fill
                  sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 20vw"
                  className="object-contain p-3 transition-transform group-hover:scale-105"
                />
              </div>
              <div className="pt-3">
                <span className="text-foreground line-clamp-2 text-sm leading-5">
                  {product.title}
                </span>
              </div>
            </a>
          ))}
        </div>
      )}
    </section>
  )
}
