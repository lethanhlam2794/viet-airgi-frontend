'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { Link, useRouter } from '@/i18n/navigation'
import { authService } from '@/services/auth/auth-service'
import { setAccessTokenCookie } from '@/services/auth/access-token-cookie'
import { loginSchema, type LoginFormValues } from '@/validationSchema/auth-schema'
import { AuthStatus } from './auth-status'
import { PasswordField } from './password-field'

type Status = { kind: 'idle' | 'loading' | 'error'; message?: string }

export function LoginForm() {
  const t = useTranslations('auth')
  const router = useRouter()
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      identifier: '',
      password: '',
    },
  })

  const onSubmit = async (values: LoginFormValues) => {
    setStatus({ kind: 'loading' })

    const result = await authService.login(values)

    if (result.kind === 'success') {
      setAccessTokenCookie(result.data)
      router.push('/')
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
        <label htmlFor="identifier" className="text-foreground mb-1 block text-sm font-medium">
          {t('identifierLabel')}
        </label>
        <input
          id="identifier"
          type="text"
          autoComplete="username"
          placeholder={t('identifierPlaceholder')}
          className={`border-border bg-surface text-foreground placeholder:text-subdued-text focus:border-primary-green-strong focus:ring-primary-green-strong w-full rounded-md border px-3 py-2 text-sm outline-none focus:ring-1 ${errors.identifier ? 'border-destructive' : ''}`}
          disabled={isSubmitting}
          {...register('identifier')}
        />
        {errors.identifier && (
          <p className="mt-1 text-xs text-destructive" role="alert">
            {errors.identifier.message}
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
          autoComplete="current-password"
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
        {isSubmitting ? '...' : t('loginButton')}
      </button>

      <p className="text-subdued-text text-center text-sm">
        <Link href="/register" className="text-primary-green-strong hover:underline">
          {t('registerLink')}
        </Link>
      </p>
    </form>
  )
}
