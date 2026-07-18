import { useTranslations } from 'next-intl'
import Image from 'next/image'
import type { GenresMacroGroupViewModel } from '@/components/features/genres-page/types/genres-page'

const TONE_STYLES: Record<string, { bg: string; text: string }> = {
  'tone-green': { bg: 'bg-category-green-background', text: 'text-category-green-foreground' },
  'tone-orange': { bg: 'bg-category-orange-background', text: 'text-category-orange-foreground' },
  'tone-amber': { bg: 'bg-category-amber-background', text: 'text-category-amber-foreground' },
  'tone-blue': { bg: 'bg-category-blue-background', text: 'text-category-blue-foreground' },
  'tone-slate': { bg: 'bg-category-slate-background', text: 'text-category-slate-foreground' },
  'tone-rose': { bg: 'bg-category-rose-background', text: 'text-category-rose-foreground' },
}

interface AgricultureDirectorySectionProps {
  group: GenresMacroGroupViewModel
}

export function AgricultureDirectorySection({ group }: AgricultureDirectorySectionProps) {
  const t = useTranslations('genres')

  const tone = TONE_STYLES[group.tone] ?? TONE_STYLES['tone-slate']

  return (
    <section
      className="bg-surface border-border rounded-sm border"
      aria-labelledby={`section-${group.key}`}
    >
      <div className="grid grid-cols-1 md:grid-cols-[220px_minmax(0,1fr)]">
        <div className={`flex flex-col items-center justify-between p-5 ${tone.bg}`}>
          <h2
            id={`section-${group.key}`}
            className={`text-center text-sm leading-snug font-bold ${tone.text}`}
          >
            {t(group.titleKey)}
          </h2>

          {group.representativeImage && (
            <div className="relative mt-3 aspect-[3/2] w-full max-w-[180px]">
              <Image
                src={group.representativeImage}
                alt={group.representativeAlt}
                fill
                className="object-contain"
                sizes="(max-width: 768px) 120px, 180px"
              />
            </div>
          )}
        </div>

        <div className="p-5">
          <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {group.categories.map((category) => (
              <div key={category.id}>
                <a
                  href={category.href}
                  className="text-foreground mb-2 block text-sm font-semibold hover:underline"
                >
                  {category.name}
                </a>
                <ul className="space-y-1.5">
                  {category.genres.map((genre) => (
                    <li key={genre.id}>
                      <a
                        href={genre.href}
                        className="text-subdued-text hover:text-primary-green-strong block text-xs transition-colors"
                      >
                        {genre.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
