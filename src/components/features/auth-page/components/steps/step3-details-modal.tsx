'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { X, ChevronLeft, Loader2 } from 'lucide-react'
import { z } from 'zod'

const detailsStepSchema = z.object({
  full_name: z.string().min(1, 'Full name is required'),
  phone: z.string().min(1, 'Phone is required').regex(/^0\d{9,10}$/, 'Invalid phone number'),
  countryCode: z.string().optional(),
})

type DetailsStepValues = z.infer<typeof detailsStepSchema>

interface Step3DetailsModalProps {
  onBack: () => void
  onSubmit: (values: DetailsStepValues) => Promise<void>
  isSubmitting?: boolean
}

export function Step3DetailsModal({
  onBack,
  onSubmit,
  isSubmitting,
}: Step3DetailsModalProps) {
  const t = useTranslations('auth')
  const commonT = useTranslations('common')
  const [consent, setConsent] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<DetailsStepValues>({
    resolver: zodResolver(detailsStepSchema),
    mode: 'onChange',
    defaultValues: {
      phone: '',
      full_name: '',
      countryCode: 'VN',
    },
  })

  const onFormSubmit = async (data: DetailsStepValues) => {
    await onSubmit(data)
  }

  return (
    <div
      className="bg-overlay/50 fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="bg-surface border-border animate-in fade-in zoom-in-95 relative w-full max-w-md rounded-xl border p-6 shadow-xl duration-200">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="text-subdued-text hover:text-foreground inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors"
            aria-label="Back"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <h2 id="modal-title" className="text-foreground text-lg font-bold">
            {t('createAccount') || 'Tạo tài khoản'}
          </h2>
          <div className="w-9" /> {/* Spacer to center the title since Close button is removed */}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4" noValidate>
          {/* Country Selection */}
          <div>
            <label htmlFor="countryCode" className="text-foreground mb-1 block text-sm font-medium">
              {t('countryLabel') || 'Quốc gia/Vùng lãnh thổ'}
            </label>
            <select
              id="countryCode"
              className="border-border bg-surface text-foreground placeholder:text-subdued-text focus:border-primary-green-strong focus:ring-primary-green-strong w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-1"
              disabled={isSubmitting}
              {...register('countryCode')}
            >
              <option value="VN">Việt Nam (VN)</option>
              <option value="US">United States (US)</option>
              <option value="JP">Japan (JP)</option>
            </select>
          </div>

          {/* Full Name */}
          <div>
            <label htmlFor="full_name" className="text-foreground mb-1 block text-sm font-medium">
              {t('fullNameLabel') || 'Họ và tên'}
            </label>
            <input
              id="full_name"
              type="text"
              placeholder={t('fullNamePlaceholder') || 'Nguyễn Văn A'}
              className={`border-border bg-surface text-foreground placeholder:text-subdued-text focus:border-primary-green-strong focus:ring-primary-green-strong w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-1 ${errors.full_name ? 'border-destructive' : ''}`}
              disabled={isSubmitting}
              {...register('full_name')}
            />
            {errors.full_name && (
              <p className="mt-1 text-xs text-destructive" role="alert">
                {errors.full_name.message}
              </p>
            )}
          </div>

          {/* Phone */}
          <div>
            <label htmlFor="phone" className="text-foreground mb-1 block text-sm font-medium">
              {t('phoneLabel') || 'Số điện thoại'}
            </label>
            <input
              id="phone"
              type="tel"
              autoComplete="tel"
              placeholder={t('phonePlaceholder') || '0901234567'}
              className={`border-border bg-surface text-foreground placeholder:text-subdued-text focus:border-primary-green-strong focus:ring-primary-green-strong w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-1 ${errors.phone ? 'border-destructive' : ''}`}
              disabled={isSubmitting}
              {...register('phone')}
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-destructive" role="alert">
                {errors.phone.message}
              </p>
            )}
          </div>

          {/* Consent Checkbox */}
          <div className="flex items-start gap-2.5">
            <input
              id="consent"
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              disabled={isSubmitting}
              className="text-primary-green-strong focus:ring-primary-green-strong mt-1 h-4 w-4 cursor-pointer rounded-sm"
            />
            <label htmlFor="consent" className="text-subdued-text select-none text-xs leading-normal">
              {t('consentLabel') || 'Tôi đồng ý với'}{' '}
              <button type="button" className="text-primary-green-strong hover:underline font-medium cursor-pointer">
                {t('termsOfUse') || 'Thỏa thuận Người dùng'}
              </button>{' '}
              {t('and') || 'và'}{' '}
              <button type="button" className="text-primary-green-strong hover:underline font-medium cursor-pointer">
                {t('privacyPolicy') || 'Chính sách Bảo mật'}
              </button>
              .
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!consent || !isValid || isSubmitting}
            className={`w-full rounded-md py-2.5 text-sm font-semibold transition-all cursor-pointer flex items-center justify-center gap-2 ${
              consent && isValid && !isSubmitting
                ? 'bg-primary-green-strong text-on-color hover:bg-primary-green-active active:bg-primary-green-deep'
                : 'bg-muted text-muted-foreground cursor-not-allowed opacity-60'
            }`}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                {commonT('processing')}
              </>
            ) : (
              t('submit') || 'Nộp'
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
