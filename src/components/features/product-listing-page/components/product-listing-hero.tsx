import Image from 'next/image'
import type { ProductListingHeroViewModel } from '../types/product-listing-page'

interface ProductListingHeroProps {
  hero: ProductListingHeroViewModel
}

export function ProductListingHero({ hero }: ProductListingHeroProps) {
  return (
    <section
      className="relative mt-4 mb-8 overflow-hidden rounded-2xl border border-neutral-200/40 bg-neutral-50/70 p-6 sm:p-8 lg:p-12 dark:border-neutral-800/40 dark:bg-neutral-900/40"
      aria-labelledby="product-listing-hero-title"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
        {/* Left: Copywriting and CTA */}
        <div className="flex flex-col items-start text-left lg:col-span-7">
          <h1
            id="product-listing-hero-title"
            className="text-3xl leading-tight font-extrabold tracking-tight text-neutral-900 sm:text-4xl lg:text-5xl dark:text-neutral-50"
          >
            {hero.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-neutral-600 sm:text-lg dark:text-neutral-400">
            {hero.description}
          </p>
          <a
            href="#"
            className="bg-brand hover:bg-brand/90 focus:ring-focus-ring mt-6 inline-flex items-center justify-center rounded-lg border border-transparent px-6 py-3 text-base font-medium text-white shadow-sm transition-colors focus:ring-2 focus:ring-offset-2 focus:outline-none"
          >
            {hero.ctaText}
          </a>
        </div>

        {/* Right: 2x2 Product Collage */}
        <div className="flex items-center justify-center lg:col-span-5">
          <div className="grid w-full max-w-[280px] grid-cols-2 gap-3.5 sm:max-w-[320px] lg:max-w-none">
            {hero.images.slice(0, 4).map((imgUrl, idx) => (
              <div
                key={idx}
                className="dark:bg-neutral-850 dark:border-neutral-750/50 relative aspect-square overflow-hidden rounded-xl border border-neutral-200/40 bg-white p-2 shadow-sm transition-transform duration-300 hover:scale-[1.03]"
              >
                <Image
                  src={imgUrl}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 140px, (max-width: 1024px) 160px, 180px"
                  className="object-contain p-2"
                  priority={idx < 2}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
