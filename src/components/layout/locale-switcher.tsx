'use client'

import { useState, useRef, useEffect } from 'react'
import { usePathname, useRouter } from '@/i18n/navigation'
import { useParams } from 'next/navigation'
import { ChevronDown, Globe } from 'lucide-react'

const LOCALE_LABELS: Record<string, string> = {
  vi: 'Tiếng Việt',
  en: 'English',
  ja: '日本語',
}

const LOCALES = ['vi', 'en', 'ja'] as const

export function LocaleSwitcher() {
  const pathname = usePathname()
  const router = useRouter()
  const params = useParams()
  const currentLocale = (params.locale as string) || 'vi'

  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function switchLocale(nextLocale: string) {
    if (nextLocale === currentLocale) {
      setIsOpen(false)
      return
    }
    router.replace(pathname, { locale: nextLocale })
    setIsOpen(false)
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="hover:text-foreground text-subdued-text flex items-center gap-1 rounded-md px-2 py-1.5 text-sm font-medium transition-colors hover:bg-surface-subtle"
        aria-label="Switch language"
        aria-expanded={isOpen}
      >
        <Globe className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">{LOCALE_LABELS[currentLocale] || currentLocale}</span>
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>

      {isOpen && (
        <ul className="bg-surface border-border absolute right-0 z-50 mt-1 min-w-[140px] overflow-hidden rounded-lg border shadow-lg animate-in fade-in zoom-in-95 duration-150">
          {LOCALES.map((locale) => (
            <li key={locale}>
              <button
                type="button"
                onClick={() => switchLocale(locale)}
                className={`hover:bg-surface-subtle flex w-full items-center px-4 py-2.5 text-left text-sm transition-colors ${
                  locale === currentLocale
                    ? 'text-primary-green-active bg-primary-green-soft font-semibold'
                    : 'text-foreground'
                }`}
              >
                {LOCALE_LABELS[locale]}
                {locale === currentLocale && (
                  <span className="ml-auto text-primary-green-strong text-xs">✓</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
