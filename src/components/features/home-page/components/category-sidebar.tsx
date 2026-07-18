'use client'

import { type FocusEvent, useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import {
  BriefcaseBusiness,
  Car,
  ChevronRight,
  Factory,
  FlaskConical,
  Grid2X2,
  Hammer,
  HeartPulse,
  Monitor,
  Package,
  Palette,
  Shirt,
  Smartphone,
  Sofa,
  Wheat,
  Sprout,
  Apple,
  Coffee,
  Leaf,
  Nut,
  Fish,
  Shield,
  Tractor,
  type LucideIcon,
} from 'lucide-react'
import {
  getActiveSortedCategories,
  getGenresByCategoryId,
  getLocalizedStorefrontText,
} from '@/components/features/home-page/data/storefront-data'
import { getGenresHref } from '@/constants/routes'

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  wheat: Wheat,
  shirt: Shirt,
  palette: Palette,
  car: Car,
  briefcase: BriefcaseBusiness,
  flask: FlaskConical,
  monitor: Monitor,
  hammer: Hammer,
  smartphone: Smartphone,
  sofa: Sofa,
  'heart-pulse': HeartPulse,
  factory: Factory,
  sprout: Sprout,
  apple: Apple,
  coffee: Coffee,
  leaf: Leaf,
  nut: Nut,
  cow: Sprout,
  fish: Fish,
  shield: Shield,
  tractor: Tractor,
}

const ICON_FALLBACK = Package

export function CategorySidebar() {
  const locale = useLocale()
  const t = useTranslations('home')
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null)
  const [pointerWithin, setPointerWithin] = useState(false)
  const [focusWithin, setFocusWithin] = useState(false)

  const categories = getActiveSortedCategories(locale)
  const activeCategory = categories.find((category) => category.id === activeCategoryId)
  const activeGenres = activeCategory ? getGenresByCategoryId(activeCategory.id, locale) : []

  function handleBlur(event: FocusEvent<HTMLElement>) {
    const isTargetInside = event.currentTarget.contains(event.relatedTarget as Node)
    if (!isTargetInside) {
      setFocusWithin(false)
      if (!pointerWithin) {
        setActiveCategoryId(null)
      }
    }
  }

  function handleMouseLeave() {
    setPointerWithin(false)
    if (!focusWithin) {
      setActiveCategoryId(null)
    }
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.key === 'Escape') {
      setActiveCategoryId(null)
    }
  }

  return (
    <aside
      className="relative hidden w-[280px] shrink-0 lg:block"
      aria-label={t('allCategories')}
      onMouseEnter={() => setPointerWithin(true)}
      onMouseLeave={handleMouseLeave}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
    >
      <h2 className="flex h-10 items-center gap-2 text-base font-bold">
          <Grid2X2 className="h-5 w-5" aria-hidden="true" />
        {t('allCategories')}
      </h2>
      <ul>
        {categories.map((category) => {
          const Icon = CATEGORY_ICONS[category.icon] ?? ICON_FALLBACK
          const isActive = category.id === activeCategoryId
          const panelId = `category-genres-${category.id}`

          return (
            <li key={category.id}>
              <a
                href={category.href}
                aria-expanded={isActive}
                aria-controls={panelId}
                onMouseEnter={() => {
                  setActiveCategoryId(category.id)
                  setPointerWithin(true)
                }}
                onFocus={() => {
                  setActiveCategoryId(category.id)
                  setFocusWithin(true)
                }}
                className={`group flex min-h-9 cursor-pointer items-center gap-2 rounded-sm px-2 text-sm transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-primary-green-strong focus-visible:outline-none ${
                  isActive ? 'bg-primary-green-soft font-semibold text-primary-green-active' : 'hover:text-primary-green-strong'
                }`}
              >
                <Icon className="text-subdued-text h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate">
                  {getLocalizedStorefrontText(category.name, locale)}
                </span>
                <ChevronRight
                  className={`text-subdued-text h-3.5 w-3.5 transition-opacity ${
                    isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  }`}
                  aria-hidden="true"
                />
              </a>
            </li>
          )
        })}
      </ul>
      <a
        href={getGenresHref(locale)}
        className="mt-1 inline-flex min-h-9 items-center gap-1 px-2 text-sm font-semibold hover:text-primary-green-strong"
      >
        {t('moreCategories')}
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
      </a>

      {activeCategory ? (
        <div className="absolute top-0 left-full z-30 h-[400px] w-[396px] pl-4">
          <section
            id={`category-genres-${activeCategory.id}`}
            aria-label={getLocalizedStorefrontText(activeCategory.name, locale)}
            className="flex h-full flex-col rounded-lg border border-border bg-surface p-6 shadow-xl"
            onMouseEnter={() => setPointerWithin(true)}
            onMouseLeave={handleMouseLeave}
          >
            <h3 className="text-lg font-bold text-content-strong">
              {getLocalizedStorefrontText(activeCategory.name, locale)}
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-x-5 gap-y-1">
              {activeGenres.map((genre) => (
                <a
                  key={genre.id}
                  href={genre.href}
                  onFocus={() => setFocusWithin(true)}
                  className="flex min-h-10 items-center text-sm text-content transition-colors duration-200 hover:text-primary-green-strong focus-visible:ring-2 focus-visible:ring-primary-green-strong focus-visible:outline-none"
                >
                  {getLocalizedStorefrontText(genre.name, locale)}
                </a>
              ))}
            </div>
            <div className="mt-auto border-t border-border pt-4">
              <a
                href={getGenresHref(locale)}
                onFocus={() => setFocusWithin(true)}
                className="text-sm font-bold underline underline-offset-4"
              >
                {t('moreCategories')}
              </a>
              <p className="mt-3 text-sm leading-5 text-content-muted">
                {getLocalizedStorefrontText(activeCategory.description, locale)}
              </p>
            </div>
          </section>
        </div>
      ) : null}
    </aside>
  )
}
