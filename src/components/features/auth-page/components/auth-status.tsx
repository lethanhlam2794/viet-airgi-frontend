'use client'

import { useTranslations } from 'next-intl'

interface AuthStatusProps {
  kind: 'idle' | 'loading' | 'success' | 'error'
  message?: string
}

export function AuthStatus({ kind, message }: AuthStatusProps) {
  const t = useTranslations('common')

  if (kind === 'idle') return null

  if (kind === 'loading') {
    return (
      <div
        className="bg-muted text-subdued-text rounded-md px-4 py-3 text-center text-sm"
        role="status"
        aria-live="polite"
      >
        {t('processing')}
      </div>
    )
  }

  if (kind === 'success' && message) {
    return (
      <div
        className="rounded-md bg-success-soft px-4 py-3 text-center text-sm text-success-strong"
        role="status"
        aria-live="polite"
      >
        {message}
      </div>
    )
  }

  if (kind === 'error' && message) {
    return (
      <div
        className="rounded-md bg-destructive-soft px-4 py-3 text-center text-sm text-destructive-strong"
        role="alert"
        aria-live="assertive"
      >
        {message}
      </div>
    )
  }

  return null
}
