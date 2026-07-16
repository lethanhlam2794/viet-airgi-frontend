import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { BadgeCheck, CircleDollarSign, ShieldCheck } from 'lucide-react'
import { createPlaceholderImageUrl } from '@/components/features/home-page/data/storefront-data'

export function SecuredTradingBanner() {
  const t = useTranslations('home')

  return (
    <section className="py-2" aria-labelledby="secured-heading">
      <div className="relative min-h-[100px] overflow-hidden bg-red-600 px-6 py-5 text-white md:px-12">
        <Image
          src={createPlaceholderImageUrl(
            1440,
            100,
            t('securedTradingImageLabel'),
            'secured-trading',
          )}
          alt=""
          fill
          sizes="1440px"
          className="object-cover opacity-20"
        />
        <div className="relative z-10 flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-5">
            <ShieldCheck className="hidden h-14 w-14 shrink-0 md:block" aria-hidden="true" />
            <div>
              <h2 id="secured-heading" className="text-2xl font-bold tracking-wide">
                {t('securedTradingTitle')}
              </h2>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/90">
                <span className="inline-flex items-center gap-1">
                  <CircleDollarSign className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('securedFunds')}
                </span>
                <span className="inline-flex items-center gap-1">
                  <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('auditedSuppliers')}
                </span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('refundPolicy')}
                </span>
              </div>
            </div>
          </div>
          <a
            href="#"
            className="inline-flex min-h-11 items-center rounded-full bg-white px-6 text-sm font-bold text-red-700 transition-colors hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-red-600 focus-visible:outline-none"
          >
            {t('learnMore')}
          </a>
        </div>
      </div>
    </section>
  )
}
