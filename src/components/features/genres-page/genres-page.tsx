import { useLocale, useTranslations } from 'next-intl'
import { resolveGenresPageViewModel } from '@/components/features/genres-page/data/genres-page-data'
import { AgricultureDirectorySection } from '@/components/features/genres-page/components/agriculture-directory-section'
import { GenresHotSearches } from '@/components/features/genres-page/components/genres-hot-searches'
import { GenresCtaBand } from '@/components/features/genres-page/components/genres-cta-band'
import { ChevronRight } from 'lucide-react'

export function GenresPage() {
  const locale = useLocale()
  const t = useTranslations('genres')
  const vm = resolveGenresPageViewModel(locale)

  return (
    <div className="bg-muted">
      <div className="storefront-container">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 py-3">
          <ol className="text-subdued-text flex items-center gap-1 text-xs">
            <li>
              <a href={`/${locale}`} className="hover:text-primary-green-strong transition-colors">
                {t('breadcrumbHome')}
              </a>
            </li>
            <li>
              <ChevronRight className="h-3 w-3" aria-hidden="true" />
            </li>
            <li>
              <span className="text-foreground">{t('breadcrumbCurrent')}</span>
            </li>
          </ol>
        </nav>

        <h1 className="sr-only">{t('pageTitle')}</h1>

        <div className="flex flex-col gap-4 pb-4">
          {vm.macroGroups.map((group) => (
            <AgricultureDirectorySection key={group.key} group={group} />
          ))}
        </div>

        <GenresHotSearches hotSearches={vm.hotSearches} />
        <GenresCtaBand />
      </div>
    </div>
  )
}
