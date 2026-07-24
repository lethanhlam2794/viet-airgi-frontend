'use client'

import { useCallback, useState } from 'react'
import { useSelector } from 'react-redux'
import { useLocale, useTranslations } from 'next-intl'
import { selectCartItemCount } from '@/store/cart/cart-selectors'
import Image from 'next/image'
import { ChevronDown, FileText, Menu, Search, ShoppingCart, Smartphone, User } from 'lucide-react'
import { Link, useRouter } from '@/i18n/navigation'
import { MobileNavigation } from '@/components/layout/mobile-navigation'
import { AllCategoriesNavigation } from '@/components/layout/all-categories-navigation'
import { LocaleSwitcher } from '@/components/layout/locale-switcher'
import { useAppDispatch } from '@/store/hooks'
import { performLogout } from '@/store/auth/auth-slice'
import { selectAuthUser, selectIsAuthenticated } from '@/store/auth/auth-selectors'

export function SiteHeader() {
  const locale = useLocale()
  const t = useTranslations('header')
  const authT = useTranslations('auth')
  const router = useRouter()
  const dispatch = useAppDispatch()

  const cartItemCount = useSelector(selectCartItemCount)
  const user = useSelector(selectAuthUser)
  const isAuthenticated = useSelector(selectIsAuthenticated)

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  const handleMenuClose = useCallback(() => setMobileMenuOpen(false), [])

  const handleLogout = useCallback(async () => {
    await dispatch(performLogout())
    router.push('/login')
  }, [dispatch, router])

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
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
            >
              <Menu className="h-6 w-6" aria-hidden="true" />
            </button>

            <a
              href={`/${locale}`}
              className="inline-flex items-center shrink-0"
            >
              <Image
                src="/images/logo-viet-agri-v2.png"
                alt="Viet Agri"
                width={160}
                height={48}
                priority
                className="h-12 w-auto"
              />
            </a>
          </div>

          <form
            data-testid="desktop-search"
            className="border-primary-green-strong hidden h-11 min-w-0 items-center overflow-hidden rounded-full border-2 lg:flex"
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
              className="bg-primary-green-strong text-on-color flex h-full w-14 shrink-0 items-center justify-center"
              aria-label={t('search')}
            >
              <Search className="h-6 w-6" aria-hidden="true" />
            </button>
          </form>

          <div className="flex items-center justify-end gap-1 lg:gap-3">
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-md lg:hidden"
              onClick={() => setSearchOpen((open) => !open)}
              aria-label={t('search')}
            >
              <Search className="h-6 w-6" aria-hidden="true" />
            </button>

            <span className="text-primary-green-strong hidden min-h-11 items-center gap-2 px-2 text-center text-xs font-medium lg:flex">
              <FileText className="h-5 w-5" aria-hidden="true" />
              <span>{t('postRequest')}</span>
            </span>

            <Link
              href="/cart"
              className="relative flex h-11 w-11 items-center justify-center rounded-md"
              aria-label={t('cart')}
            >
              <ShoppingCart className="h-6 w-6" aria-hidden="true" />
              {cartItemCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-secondary-gold px-1 text-[11px] font-bold text-white leading-none" aria-live="polite">
                  {cartItemCount > 99 ? '99+' : cartItemCount}
                </span>
              )}
            </Link>

            <LocaleSwitcher />

            <div className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen((open) => !open)}
                className="hover:text-primary-green-strong flex min-h-11 items-center gap-1.5 rounded-md px-2 text-xs font-semibold"
                aria-label="User menu"
                aria-expanded={userMenuOpen}
              >
                <User className="h-6 w-6" aria-hidden="true" />
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </button>
              {userMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                  <div className="bg-surface border-border absolute right-0 mt-2 w-56 origin-top-right rounded-md border shadow-lg ring-1 ring-black/5 focus:outline-none z-50 py-1 animate-in fade-in slide-in-from-top-2 duration-150">
                    {isAuthenticated && user ? (
                      <>
                        <div className="px-4 py-2 border-b border-border">
                          <p className="text-foreground text-sm font-semibold truncate">{user.fullName}</p>
                          <p className="text-subdued-text text-xs truncate">{user.email}</p>
                        </div>
                        <Link
                          href="/profile"
                          onClick={() => setUserMenuOpen(false)}
                          className="hover:bg-muted text-foreground block px-4 py-2 text-sm transition-colors"
                        >
                          {t('profile')}
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setUserMenuOpen(false)
                            handleLogout()
                          }}
                          className="hover:bg-muted text-destructive-strong w-full text-left block px-4 py-2 text-sm transition-colors border-t border-border"
                        >
                          {t('logout')}
                        </button>
                      </>
                    ) : (
                      <div className="p-3">
                        <Link
                          href="/login"
                          onClick={() => setUserMenuOpen(false)}
                          className="bg-primary-green-strong text-on-color hover:bg-primary-green-active block w-full rounded-md py-2 text-center text-sm font-semibold transition-colors"
                        >
                          {authT('loginButton')}
                        </Link>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {searchOpen && (
          <form
            className="border-primary-green-strong mb-3 flex h-11 items-center overflow-hidden rounded-full border-2 lg:hidden"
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
              className="bg-primary-green-strong text-on-color flex h-full w-12 items-center justify-center"
              aria-label={t('search')}
            >
              <Search className="h-6 w-6" aria-hidden="true" />
            </button>
          </form>
        )}

        <nav
          className="border-border hidden h-11 items-center justify-between border-t lg:flex"
          aria-label={t('mainNavigation')}
        >
          <div className="flex h-full items-center gap-6">
            <AllCategoriesNavigation />

            <a
              href={`/${locale}/products`}
              className="hover:text-primary-green-strong flex h-full items-center text-sm font-medium transition-colors"
            >
              {t('products')}
            </a>
          </div>

          <div className="text-subdued-text flex h-full items-center gap-7 text-sm">
            <span className="hover:text-primary-green-strong flex items-center gap-1 transition-colors">
              {t('buyer')}
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="hover:text-primary-green-strong transition-colors">
              {t('help')}
            </span>
            <span className="hover:text-primary-green-strong flex items-center gap-1 transition-colors">
              <Smartphone className="h-4 w-4" aria-hidden="true" />
              {t('apps')}
            </span>
          </div>
        </nav>
      </div>

      <MobileNavigation open={mobileMenuOpen} onClose={handleMenuClose} />
    </header>
  )
}

