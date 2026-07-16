'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { Check, ChevronRight } from 'lucide-react'
import { createPlaceholderImageUrl } from '@/components/features/home-page/data/storefront-data'

export function EasySourcing() {
  const t = useTranslations('home')
  const benefits = [
    t('easySourcingBenefitOne'),
    t('easySourcingBenefitTwo'),
    t('easySourcingBenefitThree'),
  ]

  return (
    <section className="pt-8 pb-3" aria-labelledby="sourcing-heading">
      <div className="relative min-h-[400px] overflow-hidden bg-home-easy-canvas">
        <Image
          src={createPlaceholderImageUrl(1440, 400, t('easySourcingImageLabel'), 'easy-sourcing')}
          alt={t('easySourcingImageAlt')}
          fill
          sizes="(max-width: 768px) 100vw, 1440px"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/55 to-transparent" />

        <div className="relative z-10 grid min-h-[400px] items-center gap-8 px-6 py-8 md:px-12 lg:grid-cols-[1fr_560px] lg:px-14">
          <div className="max-w-[470px]">
            <h2 id="sourcing-heading" className="text-3xl font-extrabold tracking-tight uppercase">
              {t('easySourcingTitle')}
            </h2>
            <p className="mt-5 text-sm leading-6 text-neutral-600">{t('easySourcingSubtitle')}</p>
            <ul className="mt-6 space-y-2">
              {benefits.map((item) => (
                <li key={item} className="flex items-center gap-2 text-sm text-neutral-700">
                  <Check className="h-4 w-4 text-red-600" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <a
              href="#"
              className="mt-7 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-neutral-900 hover:text-red-700 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:outline-none"
            >
              {t('learnMore')}
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <form
            className="bg-white p-6 shadow-sm md:p-7"
            onSubmit={(event) => event.preventDefault()}
          >
            <h3 className="text-xl font-semibold text-neutral-900">{t('quotationFormTitle')}</h3>
            <div className="mt-5 space-y-4">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-neutral-700">
                  {t('productNameLabel')}
                </span>
                <input
                  type="text"
                  placeholder={t('productNamePlaceholder')}
                  className="h-11 w-full border border-neutral-300 bg-white px-3 text-base transition-colors outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-neutral-700">
                  {t('productDescriptionLabel')}
                </span>
                <textarea
                  placeholder={t('productDescriptionPlaceholder')}
                  rows={3}
                  className="w-full resize-none border border-neutral-300 bg-white px-3 py-2 text-base transition-colors outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600"
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label>
                  <span className="mb-1.5 block text-sm font-medium text-neutral-700">
                    {t('purchaseQuantityLabel')}
                  </span>
                  <input
                    type="number"
                    min="1"
                    placeholder={t('purchaseQuantityPlaceholder')}
                    className="h-11 w-full border border-neutral-300 bg-white px-3 text-base transition-colors outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600"
                  />
                </label>
                <label>
                  <span className="mb-1.5 block text-sm font-medium text-neutral-700">
                    {t('purchaseUnitLabel')}
                  </span>
                  <select className="h-11 w-full border border-neutral-300 bg-white px-3 text-base transition-colors outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600">
                    <option>{t('purchaseUnitPieces')}</option>
                    <option>{t('purchaseUnitKilograms')}</option>
                    <option>{t('purchaseUnitSets')}</option>
                  </select>
                </label>
              </div>
              <button
                type="submit"
                className="inline-flex min-h-11 cursor-pointer items-center bg-red-600 px-6 text-sm font-bold text-white transition-colors hover:bg-red-700 focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:outline-none"
              >
                {t('postRequestNow')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}
