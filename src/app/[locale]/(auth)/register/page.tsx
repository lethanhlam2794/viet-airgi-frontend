import { getTranslations } from 'next-intl/server'
import { AuthShell } from '@/components/features/auth-page/components/auth-shell'
import { RegisterForm } from '@/components/features/auth-page/components/register-form'

export default async function RegisterPage() {
  const t = await getTranslations('auth')

  return (
    <AuthShell title={t('registerTitle')} subtitle={t('registerSubtitle')}>
      <RegisterForm />
    </AuthShell>
  )
}
