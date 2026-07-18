'use client'

import { useState } from 'react'
import { useRouter } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { authService } from '@/services/auth/auth-service'
import { Step1EmailEntry } from './steps/step1-email-entry'
import { Step2OtpVerifyModal } from './steps/step2-otp-verify-modal'
import { Step3TypeSelectionModal } from './steps/step3-type-selection-modal'
import { Step4DetailsModal } from './steps/step4-details-modal'
import { AuthStatus } from './auth-status'
import type { MultistepRegisterValues } from '@/validationSchema/auth-schema'

type Step =
  | 'email_entry'
  | 'otp_verify'
  | 'type_selection'
  | 'details_ca_nhan'
  | 'details_doanh_nghiep'

export function MultistepRegisterForm() {
  const t = useTranslations('auth')
  const router = useRouter()

  // Wizard state
  const [step, setStep] = useState<Step>('email_entry')
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [buyerType, setBuyerType] = useState<'business' | 'individual' | null>(null)

  // API action state
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  // Step 1: Submit email
  const handleEmailSubmit = (enteredEmail: string) => {
    setEmail(enteredEmail)
    setErrorMsg('')
    setStep('otp_verify')
  }

  // Step 2: Verify OTP (Simulate client-side verification or call API)
  const handleOtpVerify = async (enteredOtp: string): Promise<boolean> => {
    setIsSubmitting(true)
    setErrorMsg('')

    // Simulate network delay for verification
    await new Promise((resolve) => setTimeout(resolve, 800))
    setIsSubmitting(false)

    // For figma simulation, we accept any 4-digit code (e.g. 1234 or others)
    if (/^\d{4}$/.test(enteredOtp)) {
      setOtp(enteredOtp)
      setStep('type_selection')
      return true
    }

    return false
  }

  // Step 3: Select Buyer Type
  const handleTypeSelect = (selectedType: 'business' | 'individual') => {
    setBuyerType(selectedType)
    setErrorMsg('')
    if (selectedType === 'individual') {
      setStep('details_ca_nhan')
    } else {
      setStep('details_doanh_nghiep')
    }
  }

  // Step 4: Final Submit (Register user on backend)
  const handleFinalSubmit = async (values: MultistepRegisterValues) => {
    setIsSubmitting(true)
    setErrorMsg('')

    // Call API register
    const result = await authService.register({
      email: values.email,
      phone: values.phone,
      password: values.password,
      full_name: values.full_name,
    })

    setIsSubmitting(false)

    if (result.kind === 'success') {
      const params = new URLSearchParams({
        user_id: result.data.user_id,
        phone: result.data.phone,
      })
      // Redirect to standard verify-code page for actual SMS/OTP activation required by backend
      router.push(`/verify-code?${params.toString()}`)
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

      {/* Step 1 is rendered inline on the page */}
      {step === 'email_entry' && (
        <Step1EmailEntry
          defaultEmail={email}
          onSubmit={handleEmailSubmit}
          isSubmitting={isSubmitting}
        />
      )}

      {/* Step 2: Verification OTP Modal */}
      {step === 'otp_verify' && (
        <Step2OtpVerifyModal
          email={email}
          onClose={handleClose}
          onEditEmail={() => setStep('email_entry')}
          onVerify={handleOtpVerify}
          isSubmitting={isSubmitting}
        />
      )}

      {/* Step 3: Type Selection Modal */}
      {step === 'type_selection' && (
        <Step3TypeSelectionModal
          onClose={handleClose}
          onSelectType={handleTypeSelect}
          isSubmitting={isSubmitting}
        />
      )}

      {/* Step 4 (Individual): Details Form Modal */}
      {step === 'details_ca_nhan' && (
        <Step4DetailsModal
          email={email}
          buyerType="individual"
          onClose={handleClose}
          onBack={() => setStep('type_selection')}
          onSubmit={handleFinalSubmit}
          isSubmitting={isSubmitting}
        />
      )}

      {/* Step 4 (Business): Details Form Modal */}
      {step === 'details_doanh_nghiep' && (
        <Step4DetailsModal
          email={email}
          buyerType="business"
          onClose={handleClose}
          onBack={() => setStep('type_selection')}
          onSubmit={handleFinalSubmit}
          isSubmitting={isSubmitting}
        />
      )}
    </div>
  )
}
