'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { z } from 'zod'
import { Loader2, X } from 'lucide-react'
import { PasswordField } from '../password-field'
import { PasswordChecklist } from '../password-checklist'

const emailPasswordStepSchema = z
  .object({
    email: z.string().min(1, 'Email is required').email('Invalid email address'),
    password: z
      .string()
      .min(6, 'passwordMinLength')
      .max(20, 'passwordMaxLength')
      .regex(/^[^\s]+$/, 'passwordNoSpaces')
      .refine((val) => !/(.)\1/.test(val), {
        message: 'passwordNoRepeating',
      })
      .refine(
        (val) => {
          let types = 0
          if (/[a-zA-Z]/.test(val)) types++
          if (/\d/.test(val)) types++
          if (/[^a-zA-Z\d]/.test(val)) types++
          return types >= 2
        },
        {
          message: 'passwordTypeRequirement',
        },
      ),
    confirmPassword: z.string().min(1, 'confirmPasswordRequired'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'passwordsMustMatch',
    path: ['confirmPassword'],
  })

type EmailPasswordStepValues = z.infer<typeof emailPasswordStepSchema>

interface Step1EmailEntryProps {
  defaultEmail: string
  onSubmit: (email: string, password: string) => void
  onClose: () => void
  isSubmitting?: boolean
}

export function Step1EmailEntry({
  defaultEmail,
  onSubmit,
  onClose,
  isSubmitting,
}: Step1EmailEntryProps) {
  const t = useTranslations('auth')
  const commonT = useTranslations('common')

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm<EmailPasswordStepValues>({
    resolver: zodResolver(emailPasswordStepSchema),
    mode: 'onChange',
    defaultValues: {
      email: defaultEmail,
      password: '',
      confirmPassword: '',
    },
  })

  const passwordValue = watch('password', '')

  const getErrorMessage = (msg?: string) => {
    if (!msg) return undefined
    const keys = [
      'passwordMinLength',
      'passwordMaxLength',
      'passwordNoSpaces',
      'passwordNoRepeating',
      'passwordTypeRequirement',
      'confirmPasswordRequired',
      'passwordsMustMatch',
    ]
    if (keys.includes(msg)) {
      return t(msg as any)
    }
    return msg
  }

  const onFormSubmit = (data: EmailPasswordStepValues) => {
    onSubmit(data.email, data.password)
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
          <div className="w-9" /> {/* Spacer to match Back button width in other steps */}
          <h2 id="modal-title" className="text-foreground text-lg font-bold">
            {t('createAccount') || 'Tạo tài khoản'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-subdued-text hover:text-foreground inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4" noValidate>
          {/* Email */}
          <div>
            <label htmlFor="register-email" className="text-foreground mb-1 block text-sm font-medium">
              {t('emailLabel') || 'Địa chỉ email'}
            </label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              placeholder={t('emailPlaceholder') || 'user@example.com'}
              className={`border-border bg-surface text-foreground placeholder:text-subdued-text focus:border-primary-green-strong focus:ring-primary-green-strong w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-1 ${errors.email ? 'border-destructive' : ''}`}
              disabled={isSubmitting}
              {...register('email')}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-destructive" role="alert">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label htmlFor="register-password" className="text-foreground mb-1 block text-sm font-medium">
              {t('passwordLabel') || 'Mật khẩu'}
            </label>
            <PasswordField
              id="register-password"
              placeholder={t('passwordPlaceholder') || 'Nhập mật khẩu'}
              autoComplete="new-password"
              disabled={isSubmitting}
              error={getErrorMessage(errors.password?.message)}
              {...register('password')}
            />
          </div>

          {/* Confirm Password */}
          <div>
            <label htmlFor="confirm-password" className="text-foreground mb-1 block text-sm font-medium">
              {t('confirmPasswordLabel') || 'Xác nhận mật khẩu'}
            </label>
            <PasswordField
              id="confirm-password"
              placeholder={t('confirmPasswordPlaceholder') || 'Nhập lại mật khẩu'}
              autoComplete="new-password"
              disabled={isSubmitting}
              error={getErrorMessage(errors.confirmPassword?.message)}
              {...register('confirmPassword')}
            />
          </div>

          {/* Password Requirements Checklist */}
          <div className="bg-muted/50 rounded-lg p-3">
            <PasswordChecklist value={passwordValue} />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-primary-green-strong text-on-color w-full rounded-md py-2.5 text-sm font-semibold transition-colors hover:bg-primary-green-active active:bg-primary-green-deep disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                {commonT('processing')}
              </>
            ) : (
              t('continue') || 'Tiếp tục'
            )}
          </button>

          {/* Commented out social login buttons and separator per user request
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-surface text-subdued-text px-2">
                {t('orSeparator') || 'HOẶC'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <button
              type="button"
              className="border-border text-foreground hover:bg-muted flex w-full items-center justify-center gap-3 rounded-md border px-3 py-2 text-sm transition-colors cursor-pointer"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" width="24" height="24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>{t('continueWithGoogle') || 'Tiếp tục với Google'}</span>
            </button>

            <button
              type="button"
              className="border-border text-foreground hover:bg-muted flex w-full items-center justify-center gap-3 rounded-md border px-3 py-2 text-sm transition-colors cursor-pointer"
            >
              <svg className="h-5 w-5" fill="#1877F2" viewBox="0 0 24 24" width="24" height="24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
              <span>{t('continueWithFacebook') || 'Tiếp tục với Facebook'}</span>
            </button>
          </div>
          */}
        </form>
      </div>
    </div>
  )
}
