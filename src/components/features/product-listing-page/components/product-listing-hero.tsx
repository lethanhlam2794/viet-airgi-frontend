import Image from 'next/image'
import type { ProductListingHeroViewModel } from '../types/product-listing-page'

interface ProductListingHeroProps {
  hero: ProductListingHeroViewModel
}

export function ProductListingHero({ hero }: ProductListingHeroProps) {
  return (
    <section
      className="relative mt-4 mb-8 overflow-hidden rounded-2xl border border-border/40 bg-surface-subtle/70 p-6 sm:p-8 lg:p-12 dark:border-border/40 dark:bg-surface-subtle/40"
      aria-labelledby="product-listing-hero-title"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
        {/* Left: Copywriting and CTA */}
        <div className="flex flex-col items-start text-left lg:col-span-7">
          <h1
            id="product-listing-hero-title"
            className="text-3xl leading-tight font-extrabold tracking-tight text-content-strong sm:text-4xl lg:text-5xl dark:text-content-strong"
          >
            {hero.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-content sm:text-lg dark:text-content-muted">
            {hero.description}
          </p>
          <a
            href="#"
            className="bg-primary-green-strong hover:bg-primary-green-active active:bg-primary-green-deep focus:ring-focus-ring mt-6 inline-flex items-center justify-center rounded-lg border border-transparent px-6 py-3 text-base font-medium text-on-color shadow-sm transition-colors focus:ring-2 focus:ring-offset-2 focus:outline-none"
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
                className="dark:bg-surface-muted dark:border-outline-strong/50 relative aspect-square overflow-hidden rounded-xl border border-border/40 bg-surface p-2 shadow-sm transition-transform duration-300 hover:scale-[1.03]"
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
