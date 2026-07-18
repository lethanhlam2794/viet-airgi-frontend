'use client'

import { useTranslations } from 'next-intl'
import { Check, Circle } from 'lucide-react'

interface PasswordChecklistProps {
  value: string
}

export function PasswordChecklist({ value }: PasswordChecklistProps) {
  const t = useTranslations('auth')

  const isLengthValid = value.length >= 6 && value.length <= 20

  const hasNoSpaces = value.length > 0 && /^[^\s]+$/.test(value)
  const hasNoConsecutiveIdentical = value.length > 0 && !/(.)\1/.test(value)
  const isCharsValid = hasNoSpaces && hasNoConsecutiveIdentical

  let typeCount = 0
  if (/[a-z]/.test(value)) typeCount++
  if (/[A-Z]/.test(value)) typeCount++
  if (/[0-9]/.test(value)) typeCount++
  if (/[^a-zA-Z0-9]/.test(value)) typeCount++
  const isTypesValid = value.length > 0 && typeCount >= 2

  return (
    <ul className="text-subdued-text space-y-1.5 text-xs">
      <li className={`flex items-center gap-2 ${isLengthValid ? 'text-success' : ''}`}>
        {isLengthValid ? (
          <Check className="h-3.5 w-3.5 shrink-0 text-success" />
        ) : (
          <Circle className="h-3.5 w-3.5 shrink-0 text-content-faint" fill="currentColor" />
        )}
        <span>{t('passwordLengthRule')}</span>
      </li>
      <li className={`flex items-start gap-2 ${isCharsValid ? 'text-success' : ''}`}>
        {isCharsValid ? (
          <Check className="h-3.5 w-3.5 shrink-0 text-success mt-0.5" />
        ) : (
          <Circle className="h-3.5 w-3.5 shrink-0 text-content-faint mt-0.5" fill="currentColor" />
        )}
        <span className="leading-normal">
          {t('passwordCharsRule')}
        </span>
      </li>
      <li className={`flex items-center gap-2 ${isTypesValid ? 'text-success' : ''}`}>
        {isTypesValid ? (
          <Check className="h-3.5 w-3.5 shrink-0 text-success" />
        ) : (
          <Circle className="h-3.5 w-3.5 shrink-0 text-content-faint" fill="currentColor" />
        )}
        <span>{t('passwordTypeRule')}</span>
      </li>
    </ul>
  )
}
