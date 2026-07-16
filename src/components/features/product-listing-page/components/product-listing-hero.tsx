import Image from 'next/image'
import type { ProductListingHeroViewModel } from '../types/product-listing-page'

interface ProductListingHeroProps {
  hero: ProductListingHeroViewModel
}

export function ProductListingHero({ hero }: ProductListingHeroProps) {
  return (
    <section
      className="relative overflow-hidden rounded-2xl bg-neutral-50/70 dark:bg-neutral-900/40 border border-neutral-200/40 dark:border-neutral-800/40 p-6 sm:p-8 lg:p-12 mb-8 mt-4"
      aria-labelledby="product-listing-hero-title"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
        {/* Left: Copywriting and CTA */}
        <div className="lg:col-span-7 flex flex-col items-start text-left">
          <h1
            id="product-listing-hero-title"
            className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-50 leading-tight"
          >
            {hero.title}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-neutral-600 dark:text-neutral-400 max-w-2xl leading-relaxed">
            {hero.description}
          </p>
          <a
            href="#"
            className="mt-6 inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-lg text-white bg-brand hover:bg-brand/90 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-focus-ring"
          >
            {hero.ctaText}
          </a>
        </div>

        {/* Right: 2x2 Product Collage */}
        <div className="lg:col-span-5 flex justify-center items-center">
          <div className="grid grid-cols-2 gap-3.5 w-full max-w-[280px] sm:max-w-[320px] lg:max-w-none">
            {hero.images.slice(0, 4).map((imgUrl, idx) => (
              <div
                key={idx}
                className="relative aspect-square bg-white dark:bg-neutral-850 rounded-xl shadow-sm border border-neutral-200/40 dark:border-neutral-750/50 p-2 overflow-hidden hover:scale-[1.03] transition-transform duration-300"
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
