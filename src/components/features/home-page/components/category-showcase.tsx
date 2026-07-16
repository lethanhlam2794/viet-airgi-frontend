import Image from 'next/image'
import type { HomeProduct } from '@/components/features/home-page/types/home-page'

interface CategoryShowcaseProps {
  featureProduct: HomeProduct
  gridProducts: HomeProduct[]
  tint: string
}

export function CategoryShowcase({ featureProduct, gridProducts, tint }: CategoryShowcaseProps) {
  return (
    <section className="py-6" aria-label={`Industry showcase: ${featureProduct.title}`}>
      <div className="flex flex-col gap-4 xl:flex-row">
        <div className="shrink-0 xl:w-[330px]">
          <div
            className="border-border overflow-hidden rounded-md border"
            style={{ backgroundColor: tint }}
          >
            <a href={featureProduct.href} className="block">
              <div
                className="relative w-full"
                style={{ aspectRatio: '330/220' } as React.CSSProperties}
              >
                <Image
                  src={featureProduct.image}
                  alt={featureProduct.title}
                  fill
                  sizes="330px"
                  className="object-cover"
                />
              </div>
            </a>
            <div className="p-4">
              <h3
                id={`showcase-${featureProduct.id}-heading`}
                className="text-foreground text-base font-semibold"
              >
                {featureProduct.title}
              </h3>
              <p className="text-subdued-text mt-1 text-xs">
                View top suppliers and latest products in {featureProduct.title.toLowerCase()}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {gridProducts.slice(0, 4).map((p) => (
                  <a
                    key={p.id}
                    href={p.href}
                    className="border-border text-foreground hover:border-brand inline-flex h-7 items-center rounded-full border px-3 text-xs transition-colors"
                  >
                    {p.title}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {gridProducts.map((product) => (
              <a
                key={product.id}
                href={product.href}
                className="group border-border bg-surface hover:border-brand flex flex-col rounded-md border transition-colors"
              >
                <div
                  className="bg-muted relative w-full overflow-hidden rounded-t-md"
                  style={{ aspectRatio: '1' } as React.CSSProperties}
                >
                  <Image
                    src={product.image}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover transition-transform group-hover:scale-105"
                  />
                </div>
                <div className="px-2 py-2">
                  <span className="text-foreground line-clamp-2 text-xs">{product.title}</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
