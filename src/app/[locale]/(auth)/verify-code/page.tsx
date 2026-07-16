import { getTranslations } from 'next-intl/server'
import { AuthShell } from '@/components/features/auth-page/components/auth-shell'
import { VerificationCodeForm } from '@/components/features/auth-page/components/verification-code-form'

export default async function VerifyCodePage() {
  const t = await getTranslations('auth')

  return (
    <AuthShell title={t('verifyCodeTitle')} subtitle={t('verifyCodeSubtitle')}>
      <VerificationCodeForm />
    </AuthShell>
  )
}
