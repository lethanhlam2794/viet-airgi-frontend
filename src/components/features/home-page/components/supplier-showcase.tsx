import { useTranslations } from 'next-intl'
import Image from 'next/image'
import { SectionHeader } from '@/components/features/home-page/components/section-header'
import type { HomeProduct } from '@/components/features/home-page/types/home-page'

interface SupplierShowcaseProps {
  products: HomeProduct[]
}

export function SupplierShowcase({ products }: SupplierShowcaseProps) {
  const t = useTranslations('home')
  const [mainProduct, ...sideProducts] = products
  if (!mainProduct) return null

  return (
    <section className="py-6" aria-labelledby="supplier-heading">
      <SectionHeader title={t('featuredSupplier')} />
      <div className="flex flex-col gap-4 lg:flex-row">
        <div className="flex-1">
          <div className="border-border bg-surface overflow-hidden rounded-md border">
            <a href={mainProduct.href}>
              <div
                className="relative w-full"
                style={{ aspectRatio: '2/1' } as React.CSSProperties}
              >
                <Image
                  src={mainProduct.image}
                  alt={mainProduct.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </a>
            <div className="p-4">
              <h2 id="supplier-heading" className="text-foreground text-base font-semibold">
                {mainProduct.title}
              </h2>
              <p className="text-subdued-text mt-1 text-sm">
                {t('supplierIndustry', { industry: mainProduct.title })}
              </p>
              <a
                href={mainProduct.href}
                className="bg-primary-green-strong text-on-color mt-3 inline-flex h-9 items-center rounded-md px-4 text-sm font-medium transition-colors hover:bg-primary-green-active active:bg-primary-green-deep"
              >
                {t('viewDetails')}
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 lg:w-[300px]">
          {sideProducts.map((product) => (
            <a
              key={product.id}
              href={product.href}
              className="group border-border bg-surface hover:border-primary-green-strong flex gap-3 rounded-md border p-3 transition-colors"
            >
              <div className="bg-muted relative h-20 w-20 shrink-0 overflow-hidden rounded-md">
                <Image src={product.image} alt="" fill sizes="80px" className="object-cover" />
              </div>
              <div className="flex flex-col justify-center">
                <span className="text-foreground group-hover:text-primary-green-strong text-sm font-medium transition-colors">
                  {product.title}
                </span>
                <span className="text-subdued-text mt-1 text-xs">{t('viewProductDetails')}</span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
