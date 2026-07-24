'use client'

import { useState } from 'react'
import { useRouter } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { authService } from '@/services/auth/auth-service'
import { Step1EmailEntry } from './steps/step1-email-entry'
import { Step3DetailsModal } from './steps/step3-details-modal'
import { AuthStatus } from './auth-status'

type Step = 'email_entry' | 'details_entry'

interface MultistepRegisterFormProps {
  onClose: () => void
}

export function MultistepRegisterForm({ onClose }: MultistepRegisterFormProps) {
  const t = useTranslations('auth')
  const router = useRouter()

  // Wizard state
  const [step, setStep] = useState<Step>('email_entry')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // API action state
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  // Step 1: Submit credentials (email & password)
  const handleCredentialsSubmit = (enteredEmail: string, enteredPassword: string) => {
    setEmail(enteredEmail)
    setPassword(enteredPassword)
    setErrorMsg('')
    setStep('details_entry')
  }

  // Step 3: Final Submit (Register user on backend)
  const handleFinalSubmit = async (details: { full_name: string; phone: string; countryCode?: string }) => {
    setIsSubmitting(true)
    setErrorMsg('')

    // Call API register
    const result = await authService.register({
      email,
      password,
      confirm_password: password,
      fullName: details.full_name,
      phone: details.phone || undefined,
      countryCode: details.countryCode || undefined,
    })

    setIsSubmitting(false)

    if (result.kind === 'success') {
      // Redirect to standard verify-code page for actual OTP activation required by backend
      router.push(`/verify-code?email=${encodeURIComponent(email)}`)
      return
    }

    // Handle registration error
    const message = result.code_message
      ? t(result.code_message as Parameters<typeof t>[0])
      : result.message
    const displayMessage = message.startsWith('auth.') ? result.message : message
    setErrorMsg(displayMessage)
  }

  // Close wizard and return to home or login page
  const handleClose = () => {
    router.push('/login')
  }

  return (
    <div className="space-y-4">
      {errorMsg && (
        <AuthStatus
          kind="error"
          message={errorMsg}
        />
      )}

      {/* Step 1: Credentials Entry (Email & Password) */}
      {step === 'email_entry' && (
        <Step1EmailEntry
          defaultEmail={email}
          onSubmit={handleCredentialsSubmit}
          onClose={onClose}
          isSubmitting={isSubmitting}
        />
      )}

      {/* Step 2: Details Form Modal */}
      {step === 'details_entry' && (
        <Step3DetailsModal
          onBack={() => setStep('email_entry')}
          onSubmit={handleFinalSubmit}
          isSubmitting={isSubmitting}
        />
      )}
    </div>
  )
}
