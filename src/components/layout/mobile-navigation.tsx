'use client'

import { useEffect, useRef, useCallback } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { X, LogIn, UserPlus } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import {
  getLocalizedStorefrontText,
  getMobileCategoryIds,
} from '@/components/features/home-page/data/storefront-data'
import { storefrontCategories } from '@/components/features/home-page/data/storefront-mock.generated'

interface MobileNavigationProps {
  open: boolean
  onClose: () => void
}

export function MobileNavigation({ open, onClose }: MobileNavigationProps) {
  const locale = useLocale()
  const t = useTranslations('auth')
  const drawerRef = useRef<HTMLDivElement>(null)
  const categoryIds = getMobileCategoryIds()
  const categories = categoryIds
    .map((id) => storefrontCategories.find((c) => c.id === id))
    .filter((c) => c !== undefined)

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
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Navigation menu"
    >
      <div className="fixed inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />
      <div
        ref={drawerRef}
        className="bg-surface animate-in slide-in-from-left fixed inset-y-0 left-0 w-72 max-w-[80vw] shadow-lg"
      >
        <div className="border-border flex h-12 items-center justify-between border-b px-4">
          <span className="text-brand font-bold">Viet Agri</span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <nav className="overflow-y-auto py-2" style={{ maxHeight: 'calc(100vh - 3rem)' }}>
          {categories.map((category) => (
            <a
              key={category.id}
              href={category.href}
              className="text-foreground hover:bg-muted flex h-11 items-center px-4 text-sm transition-colors"
              onClick={onClose}
            >
              {getLocalizedStorefrontText(category.name, locale)}
            </a>
          ))}
          <div className="border-border mt-2 border-t pt-2">
            <Link
              href="/login"
              className="text-foreground hover:bg-muted flex h-11 items-center gap-3 px-4 text-sm transition-colors"
              onClick={onClose}
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              {t('loginTitle')}
            </Link>
            <Link
              href="/register"
              className="text-foreground hover:bg-muted flex h-11 items-center gap-3 px-4 text-sm transition-colors"
              onClick={onClose}
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              {t('registerTitle')}
            </Link>
          </div>
        </nav>
      </div>
    </div>
  )
}
