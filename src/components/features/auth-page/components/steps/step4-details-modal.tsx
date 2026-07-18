'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { X, ChevronLeft } from 'lucide-react'
import { PasswordField } from '../password-field'
import { PasswordChecklist } from '../password-checklist'
import { multistepRegisterSchema, type MultistepRegisterValues } from '@/validationSchema/auth-schema'

interface Step4DetailsModalProps {
  email: string
  buyerType: 'business' | 'individual'
  onClose: () => void
  onBack: () => void
  onSubmit: (values: MultistepRegisterValues) => Promise<void>
  isSubmitting?: boolean
}

export function Step4DetailsModal({
  email,
  buyerType,
  onClose,
  onBack,
  onSubmit,
  isSubmitting,
}: Step4DetailsModalProps) {
  const t = useTranslations('auth')
  const [consent, setConsent] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm<MultistepRegisterValues>({
    resolver: zodResolver(multistepRegisterSchema),
    mode: 'onChange',
    defaultValues: {
      email: email,
      phone: '',
      full_name: '',
      company_name: '',
      password: '',
    },
  })

  const passwordValue = watch('password') || ''

  const onFormSubmit = async (data: MultistepRegisterValues) => {
    if (!consent) return
    await onSubmit(data)
  }

  useEffect(() => {
    const handleKeyDown = (e: any) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-overlay/50 backdrop-blur-xs" onClick={onClose} />

      {/* Modal Content */}
      <div className="bg-surface border-border relative z-10 w-full max-w-md rounded-xl border p-6 shadow-xl animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
        {/* Top bar with back and close */}
        <div className="flex items-center justify-between mb-4">
          <button
            type="button"
            onClick={onBack}
            className="text-subdued-text hover:text-foreground flex items-center gap-1 text-sm font-medium cursor-pointer"
            disabled={isSubmitting}
          >
            <ChevronLeft className="h-4 w-4" />
            <span>{t('back') || 'Quay lại'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="text-subdued-text hover:text-foreground p-1 rounded-md cursor-pointer"
            aria-label={t('close') || 'Đóng'}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5">
          <div className="text-center md:text-left">
            <h3 className="text-foreground text-xl font-bold">
              {t('registerAsBuyer') || 'Đăng ký làm người mua'}
            </h3>
          </div>

          <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4" noValidate>
            {/* Country Dropdown */}
            <div>
              <label htmlFor="country" className="text-foreground mb-1 block text-sm font-medium">
                {t('countryLabel') || 'Quốc gia/Vùng lãnh thổ'}
              </label>
              <select
                id="country"
                className="border-border bg-surface text-foreground w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-primary-green-strong focus:ring-primary-green-strong focus:ring-1"
                disabled={isSubmitting}
              >
                <option value="VN">Việt Nam</option>
                <option value="US">United States</option>
                <option value="JP">Japan</option>
              </select>
            </div>

            {/* Company Name (Business Only) */}
            {buyerType === 'business' && (
              <div>
                <label htmlFor="company_name" className="text-foreground mb-1 block text-sm font-medium">
                  {t('companyNameLabel') || 'Tên Công Ty'}
                </label>
                <input
                  id="company_name"
                  type="text"
                  placeholder={t('companyNamePlaceholder') || 'Nhập tên công ty của bạn'}
                  className={`border-border bg-surface text-foreground placeholder:text-subdued-text focus:border-primary-green-strong focus:ring-primary-green-strong w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-1 ${errors.company_name ? 'border-destructive' : ''}`}
                  disabled={isSubmitting}
                  {...register('company_name')}
                />
                {errors.company_name && (
                  <p className="mt-1 text-xs text-destructive" role="alert">
                    {errors.company_name.message}
                  </p>
                )}
              </div>
            )}

            {/* Full Name */}
            <div>
              <label htmlFor="full_name" className="text-foreground mb-1 block text-sm font-medium">
                {t('fullNameLabel') || 'Họ và tên'}
              </label>
              <input
                id="full_name"
                type="text"
                autoComplete="name"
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

            {/* Phone (required by backend API) */}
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

            {/* Password */}
            <div>
              <label htmlFor="password" className="text-foreground mb-1 block text-sm font-medium">
                {t('passwordLabel') || 'Mật khẩu'}
              </label>
              <PasswordField
                id="password"
                placeholder={t('passwordPlaceholder') || 'Nhập mật khẩu'}
                autoComplete="new-password"
                disabled={isSubmitting}
                error={errors.password?.message}
                {...register('password')}
              />
            </div>

            {/* Password Requirements Checklist */}
            <div className="bg-muted/50 rounded-lg p-3">
              <PasswordChecklist value={passwordValue} />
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
              className={`w-full rounded-md py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                consent && isValid && !isSubmitting
                  ? 'bg-primary-green-strong text-on-color hover:bg-primary-green-active active:bg-primary-green-deep'
                  : 'bg-muted text-muted-foreground cursor-not-allowed opacity-60'
              }`}
            >
              {isSubmitting ? '...' : t('submit') || 'Nộp'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
