'use client'

import { useState, useRef, useEffect } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { ChevronDown, ChevronRight, Grid2X2 } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { resolveStorefrontNavigation } from '@/components/features/storefront-navigation/data/storefront-navigation-data'
import { getLocalizedStorefrontText } from '@/components/features/home-page/data/storefront-data'
import { getGenresHref } from '@/constants/routes'

export function AllCategoriesNavigation() {
  const locale = useLocale()
  const t = useTranslations('home')
  const [isOpen, setIsOpen] = useState(false)
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null)

  const containerRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  const navTree = resolveStorefrontNavigation(locale)
  const categories = navTree.categories

  // Set default active category to first one when opened
  useEffect(() => {
    if (isOpen && categories.length > 0 && !activeCategoryId) {
      setActiveCategoryId(categories[0].id)
    }
  }, [isOpen, categories, activeCategoryId])

  // Handle outside click and Escape
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false)
        buttonRef.current?.focus()
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleKeyDown)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const activeCategory = categories.find((c) => c.id === activeCategoryId)
  const activeGenres = activeCategory ? activeCategory.genres : []

  return (
    <div className="relative" ref={containerRef}>
      <div className="flex items-center gap-1">
        <Link
          href={getGenresHref(locale)}
          className="flex min-h-10 items-center gap-1.5 px-3 text-sm font-semibold text-content hover:text-primary-green-strong focus-visible:ring-2 focus-visible:ring-primary-green-strong focus-visible:outline-none"
        >
          <Grid2X2 className="h-4 w-4" aria-hidden="true" />
          {t('allCategories')}
        </Link>
        <button
          ref={buttonRef}
          type="button"
          aria-expanded={isOpen}
          aria-controls="all-categories-panel"
          aria-label={t('toggleAllCategoriesMenu') || 'Toggle categories menu'}
          onClick={() => setIsOpen(!isOpen)}
          className="flex min-h-10 w-8 items-center justify-center text-content-muted hover:text-primary-green-strong focus-visible:ring-2 focus-visible:ring-primary-green-strong focus-visible:outline-none"
        >
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {isOpen && (
        <div
          id="all-categories-panel"
          className="absolute left-0 top-full z-50 mt-1 flex h-[480px] w-[720px] rounded-lg border border-border bg-surface shadow-xl focus-visible:outline-none"
        >
          {/* Categories Sidebar */}
          <div className="w-[280px] overflow-y-auto border-r border-outline-subtle py-3">
            <ul role="tablist" aria-orientation="vertical">
              {categories.map((category) => {
                const isActive = category.id === activeCategoryId
                return (
                  <li key={category.id} role="none">
                    <Link
                      href={category.href}
                      role="tab"
                      id={`tab-${category.id}`}
                      aria-selected={isActive}
                      aria-controls={`panel-${category.id}`}
                      onMouseEnter={() => setActiveCategoryId(category.id)}
                      onFocus={() => setActiveCategoryId(category.id)}
                      onClick={() => setIsOpen(false)}
                      className={`flex min-h-10 items-center justify-between px-4 py-2 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-primary-green-strong focus-visible:outline-none ${
                        isActive
                          ? 'bg-primary-green-soft font-semibold text-primary-green-active'
                          : 'text-content hover:bg-surface-subtle hover:text-primary-green-strong'
                      }`}
                    >
                      <span className="truncate">{getLocalizedStorefrontText(category.name, locale)}</span>
                      <ChevronRight className="h-4 w-4 opacity-60" aria-hidden="true" />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Genres Panel */}
          <div
            id={activeCategoryId ? `panel-${activeCategoryId}` : undefined}
            role="tabpanel"
            aria-labelledby={activeCategoryId ? `tab-${activeCategoryId}` : undefined}
            className="flex-1 overflow-y-auto p-6"
          >
            {activeCategory && (
              <div className="flex h-full flex-col">
                <div className="mb-4">
                  <h3 className="text-base font-bold text-content-strong">
                    {getLocalizedStorefrontText(activeCategory.name, locale)}
                  </h3>
                  <p className="mt-1 text-xs text-content-muted">
                    {getLocalizedStorefrontText(activeCategory.description, locale)}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                  {activeGenres.map((genre) => (
                    <Link
                      key={genre.id}
                      href={genre.href}
                      onClick={() => setIsOpen(false)}
                      className="flex min-h-10 items-center text-sm text-content hover:text-primary-green-strong focus-visible:ring-2 focus-visible:ring-primary-green-strong focus-visible:outline-none"
                    >
                      {getLocalizedStorefrontText(genre.name, locale)}
                    </Link>
                  ))}
                </div>
                <div className="mt-auto border-t border-outline-subtle pt-4">
                  <Link
                    href={activeCategory.href}
                    onClick={() => setIsOpen(false)}
                    className="text-sm font-semibold text-primary-green-strong hover:underline"
                  >
                    {t('viewAllCategoryProducts') || 'Xem tất cả sản phẩm'}
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
