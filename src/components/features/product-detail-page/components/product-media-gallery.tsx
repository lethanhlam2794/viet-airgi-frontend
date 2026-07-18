'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import Image from 'next/image'
import type { ProductMediaImage } from '../types/product-detail-page'

interface ProductMediaGalleryProps {
  images: ProductMediaImage[]
}

export function ProductMediaGallery({ images }: ProductMediaGalleryProps) {
  const t = useTranslations('productDetail')
  const [activeIndex, setActiveIndex] = useState(0)

  if (!images || images.length === 0) {
    return (
      <div className="bg-muted text-subdued-text relative flex aspect-square w-full items-center justify-center rounded-md">
        {t('noImageAvailable')}
      </div>
    )
  }

  const currentImage = images[activeIndex]
  const isPlaceholder = currentImage.url.includes('placehold.co')
  const mainImgClassName = isPlaceholder ? 'object-contain p-4' : 'object-cover'

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-muted relative aspect-square w-full overflow-hidden rounded-lg border border-border/60 dark:border-border/40">
        <Image
          src={currentImage.url}
          alt={currentImage.alt}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 500px"
          className={mainImgClassName}
        />
      </div>

      {images.length > 1 && (
        <div
          className="flex scrollbar-thin scrollbar-thumb-neutral-300 gap-2.5 overflow-x-auto py-1"
          role="tablist"
          aria-label={t('productImageGallery')}
        >
          {images.map((img, idx) => {
            const isSelected = idx === activeIndex
            const isPlaceholderThumb = img.url.includes('placehold.co')
            const thumbImgClassName = isPlaceholderThumb ? 'object-contain p-1' : 'object-cover'

            return (
              <button
                key={img.id}
                role="tab"
                aria-selected={isSelected}
                aria-label={t('viewImage', { index: idx + 1 })}
                tabIndex={0}
                className={`bg-muted focus-visible:ring-primary-green-strong relative h-16 w-16 min-w-[4rem] overflow-hidden rounded border-2 transition-all focus:outline-none focus-visible:ring-2 ${
                  isSelected
                    ? 'border-primary-green-active shadow-sm'
                    : 'hover:border-primary-green-strong/40 border-border dark:border-border'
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
                  className={thumbImgClassName}
                />
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
