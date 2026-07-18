import Image from 'next/image'
import type { HomeProduct } from '@/components/features/home-page/types/home-page'

interface ServiceHighlightsProps {
  products: HomeProduct[]
}

export function ServiceHighlights({ products }: ServiceHighlightsProps) {
  return (
    <div className="mt-4 grid min-h-[112px] grid-cols-1 gap-3 sm:grid-cols-3">
      {products.slice(0, 3).map((product) => (
        <a
          key={product.id}
          href={product.href}
          className="group bg-muted flex min-h-[112px] items-center justify-between overflow-hidden rounded-lg px-4 py-3 transition-colors hover:bg-surface-muted"
        >
          <span className="text-foreground max-w-[120px] text-sm leading-5 font-bold">
            {product.title}
          </span>
          <span className="relative h-20 w-20 shrink-0">
            <Image
              src={product.image}
              alt=""
              fill
              sizes="80px"
              className="object-contain transition-transform group-hover:scale-105"
            />
          </span>
        </a>
      ))}
    </div>
  )
}
