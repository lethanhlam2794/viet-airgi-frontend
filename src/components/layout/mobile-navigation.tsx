'use client'

import { useEffect, useRef, useCallback, useState } from 'react'
import { useSelector } from 'react-redux'
import { useLocale, useTranslations } from 'next-intl'
import { selectCartItemCount } from '@/store/cart/cart-selectors'
import Image from 'next/image'
import { X, LogIn, UserPlus, ChevronDown, ShoppingCart, User } from 'lucide-react'
import { Link, useRouter } from '@/i18n/navigation'
import { resolveStorefrontNavigation } from '@/components/features/storefront-navigation/data/storefront-navigation-data'
import { getLocalizedStorefrontText } from '@/components/features/home-page/data/storefront-data'
import { getGenresHref } from '@/constants/routes'
import { useAppDispatch } from '@/store/hooks'
import { performLogout } from '@/store/auth/auth-slice'
import { selectAuthUser, selectIsAuthenticated } from '@/store/auth/auth-selectors'

interface MobileNavigationProps {
  open: boolean
  onClose: () => void
}

export function MobileNavigation({ open, onClose }: MobileNavigationProps) {
  const locale = useLocale()
  const tHeader = useTranslations('header')
  const tAuth = useTranslations('auth')
  const router = useRouter()
  const dispatch = useAppDispatch()

  const cartItemCount = useSelector(selectCartItemCount)
  const user = useSelector(selectAuthUser)
  const isAuthenticated = useSelector(selectIsAuthenticated)

  const drawerRef = useRef<HTMLDivElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)
  const [expandedCategoryId, setExpandedCategoryId] = useState<string | null>(null)

  const handleLogout = useCallback(async () => {
    await dispatch(performLogout())
    router.push('/login')
  }, [dispatch, router])

  const navTree = resolveStorefrontNavigation(locale)
  const categories = navTree.categories

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        onClose()
      }
    },
    [open, onClose],
  )

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  useEffect(() => {
    if (open) {
      previousFocusRef.current = document.activeElement as HTMLElement
      document.body.style.overflow = 'hidden'
      drawerRef.current?.focus()
    } else {
      document.body.style.overflow = ''
      previousFocusRef.current?.focus()
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  if (!open) return null

  const toggleCategory = (catId: string) => {
    setExpandedCategoryId(expandedCategoryId === catId ? null : catId)
  }

  return (
    <div
      id="mobile-navigation"
      className="fixed inset-0 z-50 lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Navigation menu"
    >
      <div className="fixed inset-0 bg-overlay/50" onClick={onClose} aria-hidden="true" />
      <div
        ref={drawerRef}
        tabIndex={-1}
        className="bg-surface animate-in slide-in-from-left fixed inset-y-0 left-0 w-72 max-w-[80vw] shadow-lg focus-visible:outline-none flex flex-col"
      >
        <div className="border-border flex h-12 items-center justify-between border-b px-4 shrink-0">
          <a
            href={`/${locale}`}
            className="inline-flex items-center shrink-0"
            onClick={onClose}
          >
            <Image
              src="/images/logo-viet-agri-v2.png"
              alt="Viet Agri"
              width={130}
              height={40}
              className="h-10 w-auto"
            />
          </a>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <nav className="overflow-y-auto py-2 flex-1" style={{ maxHeight: 'calc(100vh - 3rem)' }}>
          <a
            href={getGenresHref(locale)}
            className="text-foreground hover:bg-muted flex h-11 items-center border-b border-outline-subtle px-4 text-sm font-semibold transition-colors"
            onClick={onClose}
          >
            {tHeader('allCategories') || 'Tất cả danh mục'}
          </a>
          <a
            href={`/${locale}/products`}
            className="text-foreground hover:bg-muted flex h-11 items-center border-b border-outline-subtle px-4 text-sm font-semibold transition-colors"
            onClick={onClose}
          >
            {tHeader('products')}
          </a>

          {categories.map((category) => (
            <div key={category.id} className="flex flex-col">
              <div className="flex items-center justify-between border-b border-outline-subtle pr-2">
                <a
                  href={category.href}
                  className="text-foreground hover:bg-muted flex h-11 flex-1 items-center px-4 text-sm transition-colors"
                  onClick={onClose}
                >
                  {getLocalizedStorefrontText(category.name, locale)}
                </a>
                <button
                  type="button"
                  aria-expanded={expandedCategoryId === category.id}
                  aria-label={tHeader('toggleGenres') || 'Toggle genres'}
                  onClick={() => toggleCategory(category.id)}
                  className="flex h-11 w-11 items-center justify-center text-content-muted focus-visible:outline-none"
                >
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-200 ${expandedCategoryId === category.id ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              </div>
              {expandedCategoryId === category.id && (
                <ul className="bg-surface-subtle pl-6 divide-y divide-neutral-100">
                  {category.genres.map((genre) => (
                    <li key={genre.id}>
                      <a
                        href={genre.href}
                        className="text-foreground hover:bg-muted flex h-11 items-center px-4 text-sm transition-colors"
                        onClick={onClose}
                      >
                        {getLocalizedStorefrontText(genre.name, locale)}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}

          <div className="border-border mt-2 border-t pt-2">
            <Link
              href="/cart"
              className="text-foreground hover:bg-muted flex h-11 items-center gap-3 px-4 text-sm transition-colors relative"
              onClick={onClose}
            >
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
              {tHeader('cart')}
              {cartItemCount > 0 && (
                <span className="ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full bg-secondary-gold px-1 text-[11px] font-bold text-white leading-none">
                  {cartItemCount > 99 ? '99+' : cartItemCount}
                </span>
              )}
            </Link>
            {isAuthenticated && user ? (
              <>
                <div className="px-4 py-2 border-b border-border bg-muted/30">
                  <p className="text-foreground text-sm font-semibold truncate">{user.fullName}</p>
                  <p className="text-subdued-text text-xs truncate">{user.email}</p>
                </div>
                <Link
                  href="/profile"
                  className="text-foreground hover:bg-muted flex h-11 items-center gap-3 px-4 text-sm font-semibold transition-colors"
                  onClick={onClose}
                >
                  <User className="h-4 w-4" aria-hidden="true" />
                  {tHeader('profile')}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    onClose()
                    handleLogout()
                  }}
                  className="text-destructive-strong hover:bg-muted flex h-11 w-full items-center gap-3 px-4 text-sm font-semibold transition-colors text-left"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  {tHeader('logout')}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-foreground hover:bg-muted flex h-11 items-center gap-3 px-4 text-sm transition-colors"
                  onClick={onClose}
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  {tAuth('loginTitle')}
                </Link>
                <Link
                  href="/register"
                  className="text-foreground hover:bg-muted flex h-11 items-center gap-3 px-4 text-sm transition-colors"
                  onClick={onClose}
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  {tAuth('registerTitle')}
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </div>
  )
}
