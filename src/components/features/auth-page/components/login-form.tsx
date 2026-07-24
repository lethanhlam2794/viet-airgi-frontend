'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations, useLocale } from 'next-intl'
import { Loader2 } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { useRouter } from '@/i18n/navigation'
import { loginSchema, type LoginFormValues } from '@/validationSchema/auth-schema'
import { useAppDispatch } from '@/store/hooks'
import { loginAndBootstrap } from '@/store/auth/auth-slice'
import { AuthStatus } from './auth-status'
import { PasswordField } from './password-field'
import { MultistepRegisterForm } from './multistep-register-form'

type Status = { kind: 'idle' | 'loading' | 'error'; message?: string }

export function LoginForm() {
  const t = useTranslations('auth')
  const commonT = useTranslations('common')
  const router = useRouter()
  const dispatch = useAppDispatch()
  const searchParams = useSearchParams()
  const [isRegisterOpen, setIsRegisterOpen] = useState(false)

  useEffect(() => {
    if (searchParams?.get('register') === 'true') {
      setIsRegisterOpen(true)
    }
  }, [searchParams])
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const locale = useLocale()

  const onSubmit = async (values: LoginFormValues) => {
    setStatus({ kind: 'loading' })

    const result = await dispatch(loginAndBootstrap(values))

    if (loginAndBootstrap.fulfilled.match(result)) {
      window.location.href = `/${locale}`
      return
    }

    const errorPayload = result.payload as { message?: string; code_message?: string }
    const message = errorPayload?.code_message
      ? t(errorPayload.code_message as Parameters<typeof t>[0])
      : errorPayload?.message || t('loginFailed')
    const displayMessage = (typeof message === 'string' && message.startsWith('auth.')) ? errorPayload?.message || t('loginFailed') : message
    setStatus({ kind: 'error', message: displayMessage as string })
  }

  const handleRegisterClose = () => {
    setIsRegisterOpen(false)
    router.replace('/login')
  }

  const isSubmitting = status.kind === 'loading'

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <AuthStatus
          kind={status.kind === 'loading' ? 'loading' : status.kind === 'error' ? 'error' : 'idle'}
          message={status.message}
        />

        <div>
          <label htmlFor="email" className="text-foreground mb-1 block text-sm font-medium">
            {t('emailLabel')}
          </label>
          <input
            id="email"
            type="text"
            autoComplete="username"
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
            autoComplete="current-password"
            disabled={isSubmitting}
            error={errors.password?.message}
            {...register('password')}
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-primary-green-strong text-on-color w-full rounded-md py-2.5 text-sm font-semibold transition-colors hover:bg-primary-green-active active:bg-primary-green-deep disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              {commonT('processing')}
            </>
          ) : (
            t('loginButton')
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

        <div className="text-center pt-2">
          <button
            type="button"
            className="text-subdued-text hover:text-primary-green-strong text-sm transition-colors cursor-pointer"
          >
            {t('loginWithQrCode') || 'Đăng nhập bằng mã QR'}
          </button>
        </div>
        */}

        <p className="text-subdued-text text-center text-sm pt-4">
          <button
            type="button"
            onClick={() => setIsRegisterOpen(true)}
            className="text-primary-green-strong hover:underline font-medium cursor-pointer"
          >
            {t('registerLink')}
          </button>
        </p>
      </form>

      {isRegisterOpen && (
        <MultistepRegisterForm onClose={handleRegisterClose} />
      )}
    </>
  )
}
