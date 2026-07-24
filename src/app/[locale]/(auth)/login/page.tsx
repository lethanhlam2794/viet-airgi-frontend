import { Suspense } from 'react'
import { getTranslations } from 'next-intl/server'
import { AuthShell } from '@/components/features/auth-page/components/auth-shell'
import { LoginForm } from '@/components/features/auth-page/components/login-form'

export default async function LoginPage() {
  const t = await getTranslations('auth')

  return (
    <AuthShell title={t('loginTitle')} subtitle={t('loginSubtitle')}>
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  )
}
