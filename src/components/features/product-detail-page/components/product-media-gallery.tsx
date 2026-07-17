'use client'

import { useState } from 'react'
import Image from 'next/image'
import type { ProductMediaImage } from '../types/product-detail-page'

interface ProductMediaGalleryProps {
  images: ProductMediaImage[]
}

export function ProductMediaGallery({ images }: ProductMediaGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)

  if (!images || images.length === 0) {
    return (
      <div className="bg-muted text-subdued-text relative flex aspect-square w-full items-center justify-center rounded-md">
        No Image Available
      </div>
    )
  }

  const currentImage = images[activeIndex]

  return (
    <div className="flex flex-col gap-4">
      {/* Main Large Image */}
      <div className="bg-muted relative aspect-square w-full overflow-hidden rounded-lg border border-neutral-200/60 dark:border-neutral-800/40">
        <Image
          src={currentImage.url}
          alt={currentImage.alt}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 500px"
          className="object-contain p-4"
        />
      </div>

      {/* Thumbnails list */}
      {images.length > 1 && (
        <div
          className="flex scrollbar-thin scrollbar-thumb-neutral-300 gap-2.5 overflow-x-auto py-1"
          role="tablist"
          aria-label="Product image gallery"
        >
          {images.map((img, idx) => {
            const isSelected = idx === activeIndex
            return (
              <button
                key={img.id}
                role="tab"
                aria-selected={isSelected}
                aria-label={`View image ${idx + 1}`}
                tabIndex={0}
                className={`bg-muted focus-visible:ring-brand relative h-16 w-16 min-w-[4rem] overflow-hidden rounded border-2 transition-all focus:outline-none focus-visible:ring-2 ${
                  isSelected
                    ? 'border-brand shadow-sm'
                    : 'hover:border-brand/40 border-neutral-200 dark:border-neutral-800'
                }`}
                onClick={() => setActiveIndex(idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setActiveIndex(idx)
                  }
                }}
              >
                <Image
                  src={img.url}
                  alt={img.alt}
                  fill
                  sizes="64px"
                  className="object-contain p-1"
                />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
