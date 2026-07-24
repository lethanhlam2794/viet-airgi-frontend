'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { Link, useRouter } from '@/i18n/navigation'
import { authService } from '@/services/auth/auth-service'
import { registerSchema, type RegisterFormValues } from '@/validationSchema/auth-schema'
import { AuthStatus } from './auth-status'
import { PasswordField } from './password-field'

type Status = { kind: 'idle' | 'loading' | 'error'; message?: string }

export function RegisterForm() {
  const t = useTranslations('auth')
  const router = useRouter()
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      phone: '',
      email: '',
      password: '',
      full_name: '',
      countryCode: 'VN',
    },
  })

  const onSubmit = async (values: RegisterFormValues) => {
    setStatus({ kind: 'loading' })

    const result = await authService.register({
      email: values.email,
      password: values.password,
      fullName: values.full_name,
      phone: values.phone || undefined,
      countryCode: values.countryCode || undefined,
    })

    if (result.kind === 'success') {
      router.push(`/verify-code?email=${encodeURIComponent(values.email)}`)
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
        <label htmlFor="country" className="text-foreground mb-1 block text-sm font-medium">
          {t('countryLabel') || 'Quốc gia/Vùng lãnh thổ'}
        </label>
        <select
          id="country"
          className="border-border bg-surface text-foreground w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-primary-green-strong focus:ring-primary-green-strong focus:ring-1"
          disabled={isSubmitting}
          {...register('countryCode')}
        >
          <option value="VN">Việt Nam</option>
          <option value="US">United States</option>
          <option value="JP">Japan</option>
        </select>
      </div>

      <div>
        <label htmlFor="full_name" className="text-foreground mb-1 block text-sm font-medium">
          {t('fullNameLabel')}
        </label>
        <input
          id="full_name"
          type="text"
          autoComplete="name"
          placeholder={t('fullNamePlaceholder')}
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

      <div>
        <label htmlFor="phone" className="text-foreground mb-1 block text-sm font-medium">
          {t('phoneLabel')}
        </label>
        <input
          id="phone"
          type="tel"
          autoComplete="tel"
          placeholder={t('phonePlaceholder')}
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

      <div>
        <label htmlFor="email" className="text-foreground mb-1 block text-sm font-medium">
          {t('emailLabel')}
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          placeholder={t('emailPlaceholder')}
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

      <div>
        <label htmlFor="password" className="text-foreground mb-1 block text-sm font-medium">
          {t('passwordLabel')}
        </label>
        <PasswordField
          id="password"
          placeholder={t('passwordPlaceholder')}
          autoComplete="new-password"
          disabled={isSubmitting}
          error={errors.password?.message}
          {...register('password')}
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="bg-primary-green-strong text-on-color w-full rounded-md py-2.5 text-sm font-semibold transition-colors hover:bg-primary-green-active active:bg-primary-green-deep disabled:opacity-60"
      >
        {isSubmitting ? '...' : t('registerButton')}
      </button>

      <p className="text-subdued-text text-center text-sm">
        <Link href="/login" className="text-primary-green-strong hover:underline">
          {t('loginLink')}
        </Link>
      </p>
    </form>
  )
}
