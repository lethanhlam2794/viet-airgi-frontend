import { useTranslations } from 'next-intl'
import type { GenresHotSearchViewModel } from '@/components/features/genres-page/types/genres-page'

interface GenresHotSearchesProps {
  hotSearches: GenresHotSearchViewModel[]
}

export function GenresHotSearches({ hotSearches }: GenresHotSearchesProps) {
  const t = useTranslations('genres')

  return (
    <section className="mt-8" aria-labelledby="hot-searches-heading">
      <h2
        id="hot-searches-heading"
        className="text-foreground mb-4 text-center text-lg font-semibold"
      >
        {t('hotSearchesTitle')}
      </h2>
      <div className="bg-surface border-border flex flex-wrap gap-2 border px-5 py-5">
        {hotSearches.map((item) => (
          <a
            key={item.id}
            href={item.href}
            className="border-border text-subdued-text hover:border-primary-green-strong hover:text-primary-green-strong focus-visible:outline-focus-ring bg-surface-subtle inline-flex min-h-7 items-center rounded-[2px] border px-3 py-1 text-xs leading-4 transition-colors focus-visible:outline-2"
          >
            {item.name}
          </a>
        ))}
      </div>
    </section>
  )
}
