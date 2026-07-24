'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useSearchParams, useRouter } from 'next/navigation'
import { authService } from '@/services/auth/auth-service'
import { OTP_PURPOSE } from '@/services/auth/auth-types'
import { verifyOtpSchema, type VerifyOtpFormValues } from '@/validationSchema/auth-schema'
import { AuthStatus } from './auth-status'

type Status = { kind: 'idle' | 'loading' | 'error'; message?: string }

export function VerificationCodeForm() {
  const t = useTranslations('auth')
  const router = useRouter()
  const searchParams = useSearchParams()
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  const email = searchParams.get('email') ?? ''

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VerifyOtpFormValues>({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: { otp: '' },
  })

  const onSubmit = async (values: VerifyOtpFormValues) => {
    if (!email) {
      setStatus({ kind: 'error', message: t('networkError') })
      return
    }

    setStatus({ kind: 'loading' })

    if (process.env.NODE_ENV === 'development') {
      console.log('[DEV] OTP verify payload:', { email, otp: values.otp, purpose: OTP_PURPOSE.ACCOUNT_ACTIVATION })
    }

    const result = await authService.verifyOtp({
      email,
      otp: values.otp,
      purpose: OTP_PURPOSE.ACCOUNT_ACTIVATION,
    })

    if (result.kind === 'success') {
      router.push('/login')
      return
    }

    const message = result.code_message
      ? t(result.code_message as Parameters<typeof t>[0])
      : result.message
    const displayMessage = message.startsWith('auth.') ? result.message : message
    setStatus({ kind: 'error', message: displayMessage })
  }

  const isSubmitting = status.kind === 'loading'

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <AuthStatus
        kind={status.kind === 'loading' ? 'loading' : status.kind === 'error' ? 'error' : 'idle'}
        message={status.message}
      />

      <div>
        <label htmlFor="otp" className="text-foreground mb-1 block text-sm font-medium">
          {t('otpLabel')}
        </label>
        <input
          id="otp"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          placeholder={t('otpPlaceholder')}
          maxLength={6}
          className={`border-border bg-surface text-foreground placeholder:text-subdued-text focus:border-primary-green-strong focus:ring-primary-green-strong w-full rounded-md border px-3 py-2 text-center text-lg tracking-widest outline-none focus:ring-1 ${errors.otp ? 'border-destructive' : ''}`}
          disabled={isSubmitting}
          {...register('otp')}
        />
        {errors.otp && (
          <p className="mt-1 text-xs text-destructive" role="alert">
            {errors.otp.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="bg-primary-green-strong text-on-color w-full rounded-md py-2.5 text-sm font-semibold transition-colors hover:bg-primary-green-active active:bg-primary-green-deep disabled:opacity-60"
      >
        {isSubmitting ? '...' : t('verifyButton')}
      </button>
    </form>
  )
}
