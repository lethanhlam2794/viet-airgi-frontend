import { useTranslations } from 'next-intl'

export function GenresCtaBand() {
  const t = useTranslations('genres')

  return (
    <section className="pt-8 pb-8" aria-labelledby="genres-cta-heading">
      <h2
        id="genres-cta-heading"
        className="text-foreground mb-4 text-center text-lg font-semibold"
      >
        {t('ctaBandTitle')}
      </h2>

      <div className="bg-surface border-border grid grid-cols-1 border lg:grid-cols-2 lg:divide-x">
        <div className="border-border flex flex-col items-start border-b p-6 text-left lg:border-b-0">
          <h3 className="text-foreground mb-2 text-sm font-bold">{t('sourcingRequestTitle')}</h3>
          <p className="text-subdued-text mb-4 text-xs leading-5">
            {t('sourcingRequestDescription')}
          </p>
          <button
            type="button"
            className="border-primary-green-strong text-primary-green-strong focus-visible:outline-focus-ring inline-flex min-h-[44px] items-center rounded-[2px] border bg-surface px-4 text-xs font-medium transition-colors hover:bg-primary-green-soft focus-visible:outline-2"
          >
            {t('sourcingRequestCta')}
          </button>
        </div>

        <div className="flex flex-col items-start p-6 text-left">
          <h3 className="text-foreground mb-2 text-sm font-bold">{t('productAlertTitle')}</h3>
          <p className="text-subdued-text mb-4 text-xs leading-5">{t('productAlertDescription')}</p>
          <button
            type="button"
            className="border-border text-subdued-text hover:border-primary-green-strong hover:text-primary-green-strong focus-visible:outline-focus-ring inline-flex min-h-[44px] items-center rounded-[2px] border bg-surface px-4 text-xs font-medium transition-colors focus-visible:outline-2"
          >
            {t('productAlertCta')}
          </button>
        </div>
      </div>
    </section>
  )
}
