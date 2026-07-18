import Image from 'next/image'
import type { HomeProduct } from '@/components/features/home-page/types/home-page'

interface ProductTileProps {
  product: HomeProduct
  priority?: boolean
  aspectRatio?: string
}

export function ProductTile({ product, priority = false, aspectRatio = '1' }: ProductTileProps) {
  const isPlaceholder = product.image.includes('placehold.co')
  const imgClassName = isPlaceholder
    ? 'object-contain p-3 transition-transform group-hover:scale-105'
    : 'object-cover transition-transform group-hover:scale-105'

  return (
    <a href={product.href} className="group bg-surface flex min-w-0 flex-col">
      <div className="bg-muted relative w-full overflow-hidden rounded-md" style={{ aspectRatio }}>
        <Image
          src={product.image}
          alt=""
          fill
          sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 20vw"
          className={imgClassName}
          priority={priority}
        />
      </div>
      <div className="pt-3">
        <span className="text-foreground line-clamp-2 text-sm leading-5">{product.title}</span>
      </div>
    </a>
  )
}
