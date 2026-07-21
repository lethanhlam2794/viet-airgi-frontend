'use client'

import { Globe } from 'lucide-react'

const LOCALE_LABELS: Record<string, string> = {
  vi: 'Tiếng Việt',
  en: 'English',
  ja: '日本語',
}

export function LocaleSwitcher() {
  return (
    <div className="relative">
      <div className="hover:text-foreground text-subdued-text flex items-center gap-1 rounded-md px-2 py-1.5 text-sm font-medium">
        <Globe className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">{LOCALE_LABELS['vi']}</span>
      </div>
    </div>
  )
}
