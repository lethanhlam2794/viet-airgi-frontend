'use client'

import { useCallback, useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { ChevronDown, FileText, Menu, Search, ShoppingCart, Smartphone, User } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { MobileNavigation } from '@/components/layout/mobile-navigation'

export function SiteHeader() {
  const locale = useLocale()
  const t = useTranslations('header')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  const handleMenuClose = useCallback(() => setMobileMenuOpen(false), [])

  return (
    <header className="border-border bg-surface sticky top-0 z-40 w-full border-b" role="banner">
      <div className="storefront-container">
        <div className="grid h-[72px] grid-cols-[auto_1fr_auto] items-center gap-3 lg:grid-cols-[190px_minmax(0,1fr)_280px] lg:gap-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-md lg:hidden"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label={t('menu')}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <a
              href={`/${locale}`}
              className="text-brand text-2xl font-extrabold tracking-tight whitespace-nowrap"
            >
              Viet Agri
            </a>
          </div>

          <form
            data-testid="desktop-search"
            className="border-brand hidden h-11 min-w-0 items-center overflow-hidden rounded-full border-2 lg:flex"
            onSubmit={(event) => event.preventDefault()}
            role="search"
          >
            <button
              type="button"
              className="border-border text-foreground flex h-full shrink-0 items-center gap-1 border-r px-4 text-sm"
            >
              {t('products')}
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </button>
            <input
              type="search"
              placeholder={t('searchPlaceholder')}
              className="placeholder:text-subdued-text h-full min-w-0 flex-1 bg-transparent px-4 text-base outline-none"
            />
            <button
              type="submit"
              className="bg-brand text-brand-foreground flex h-full w-14 shrink-0 items-center justify-center"
              aria-label={t('search')}
            >
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>
          </form>

          <div className="flex items-center justify-end gap-1 lg:gap-3">
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-md lg:hidden"
              onClick={() => setSearchOpen((open) => !open)}
              aria-label={t('search')}
            >
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>

            <a
              href="#"
              className="text-brand hidden min-h-11 items-center gap-2 px-2 text-center text-xs font-medium lg:flex"
            >
              <FileText className="h-5 w-5" aria-hidden="true" />
              <span>{t('postRequest')}</span>
            </a>

            <button
              type="button"
              className="hidden h-11 w-11 items-center justify-center rounded-md xl:inline-flex"
              aria-label={t('cart')}
            >
              <ShoppingCart className="h-5 w-5" aria-hidden="true" />
            </button>

            <Link
              href="/login"
              className="flex min-h-11 items-center gap-2 rounded-md px-2 text-xs"
              aria-label={t('account')}
            >
              <User className="h-5 w-5" aria-hidden="true" />
              <span className="hidden lg:inline">{t('account')}</span>
            </Link>
          </div>
        </div>

        {searchOpen && (
          <form
            className="border-brand mb-3 flex h-11 items-center overflow-hidden rounded-full border-2 lg:hidden"
            onSubmit={(event) => event.preventDefault()}
            role="search"
          >
            <input
              type="search"
              placeholder={t('searchPlaceholder')}
              className="placeholder:text-subdued-text h-full min-w-0 flex-1 bg-transparent px-4 text-base outline-none"
            />
            <button
              type="submit"
              className="bg-brand text-brand-foreground flex h-full w-12 items-center justify-center"
              aria-label={t('search')}
            >
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>
          </form>
        )}

        <nav
          className="border-border hidden h-11 items-center justify-between border-t lg:flex"
          aria-label={t('mainNavigation')}
        >
          <div className="flex h-full items-center gap-6">
            <a
              href={`/${locale}/genres`}
              className="flex h-full items-center gap-2 text-sm font-medium"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
              {t('allCategories')}
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <a
              href={`/${locale}/products`}
              className="hover:text-brand flex h-full items-center text-sm font-medium transition-colors"
            >
              {t('products')}
            </a>
          </div>

          <div className="text-subdued-text flex h-full items-center gap-7 text-sm">
            <a href="#" className="hover:text-brand flex items-center gap-1 transition-colors">
              {t('buyer')}
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a href="#" className="hover:text-brand transition-colors">
              {t('help')}
            </a>
            <a href="#" className="hover:text-brand flex items-center gap-1 transition-colors">
              <Smartphone className="h-4 w-4" aria-hidden="true" />
              {t('apps')}
            </a>
          </div>
        </nav>
      </div>

      <MobileNavigation open={mobileMenuOpen} onClose={handleMenuClose} />
    </header>
  )
}
