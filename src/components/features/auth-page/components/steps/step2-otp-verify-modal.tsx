'use client'

import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react'
import { useTranslations } from 'next-intl'
import { X } from 'lucide-react'

interface Step2OtpVerifyModalProps {
  email: string
  onClose: () => void
  onEditEmail: () => void
  onVerify: (otp: string) => Promise<boolean>
  isSubmitting?: boolean
}

export function Step2OtpVerifyModal({
  email,
  onClose,
  onEditEmail,
  onVerify,
  isSubmitting,
}: Step2OtpVerifyModalProps) {
  const t = useTranslations('auth')
  const [otp, setOtp] = useState<string[]>(['', '', '', ''])
  const [countdown, setCountdown] = useState(60)
  const [errorMsg, setErrorMsg] = useState('')
  const inputsRef = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [countdown])

  const handleInputChange = (value: string, index: number) => {
    const cleanedValue = value.replace(/\D/g, '').slice(-1)
    const newOtp = [...otp]
    newOtp[index] = cleanedValue
    setOtp(newOtp)
    setErrorMsg('')

    if (cleanedValue !== '' && index < 3) {
      inputsRef.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace' && otp[index] === '' && index > 0) {
      const newOtp = [...otp]
      newOtp[index - 1] = ''
      setOtp(newOtp)
      inputsRef.current[index - 1]?.focus()
    }
  }

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const pastedData = e.clipboardData.getData('text').trim()
    if (!/^\d{4}$/.test(pastedData)) return

    const digits = pastedData.split('')
    setOtp(digits)
    setErrorMsg('')
    inputsRef.current[3]?.focus()
  }

  const handleResend = () => {
    if (countdown > 0) return
    setCountdown(60)
    setErrorMsg('')
    // Trigger OTP resend mock or api call
  }

  const handleVerifyClick = async () => {
    const code = otp.join('')
    if (code.length < 4) {
      setErrorMsg(t('otpRequired') || 'Vui lòng nhập đầy đủ mã OTP')
      return
    }
    const success = await onVerify(code)
    if (!success) {
      setErrorMsg(t('OTP_INVALID') || 'Mã xác thực không chính xác.')
    }
  }

  // Auto-verify when 4 digits are entered
  useEffect(() => {
    const code = otp.join('')
    if (code.length === 4 && !isSubmitting) {
      handleVerifyClick()
    }
  }, [otp])

  useEffect(() => {
    const handleGlobalKeyDown = (e: any) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleGlobalKeyDown)
    return () => window.removeEventListener('keydown', handleGlobalKeyDown)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-overlay/50 backdrop-blur-xs" onClick={onClose} />

      {/* Modal Content */}
      <div className="bg-surface border-border relative z-10 w-full max-w-md rounded-xl border p-6 shadow-xl animate-in fade-in zoom-in-95 duration-200">
        <button
          type="button"
          onClick={onClose}
          className="text-subdued-text hover:text-foreground absolute top-4 right-4 p-1 rounded-md cursor-pointer"
          aria-label={t('close') || 'Đóng'}
        >
          <X className="h-5 w-5" />
        </button>

        <div className="space-y-6">
          <div className="space-y-1 text-center md:text-left">
            <h3 className="text-foreground text-xl font-bold">
              {t('createAccount') || 'Tạo tài khoản'}
            </h3>
            <p className="text-subdued-text text-sm leading-relaxed">
              {t('verificationSent') || 'Nhập mã xác minh đã được gửi đến'}{' '}
              <strong className="text-foreground">{email}</strong>{' '}
              <button
                type="button"
                onClick={onEditEmail}
                className="text-primary-green-strong hover:underline font-medium cursor-pointer ml-1 inline-block"
              >
                {t('editEmail') || 'Biên tập'}
              </button>
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex justify-center gap-3">
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    inputsRef.current[idx] = el
                  }}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleInputChange(e.target.value, idx)}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  onPaste={handlePaste}
                  disabled={isSubmitting}
                  className="bg-muted text-foreground border-border focus:border-primary-green-strong focus:ring-primary-green-strong h-12 w-12 rounded-lg border text-center text-lg font-semibold outline-none focus:ring-1"
                />
              ))}
            </div>

            {errorMsg && (
              <p className="text-center text-xs font-medium text-destructive" role="alert">
                {errorMsg}
              </p>
            )}

            <div className="text-center">
              {countdown > 0 ? (
                <span className="text-subdued-text text-sm">
                  {t('resendIn') || 'Tiến lên'} ({countdown}s)
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleResend}
                  className="text-primary-green-strong hover:underline text-sm font-medium cursor-pointer"
                >
                  {t('resendCode') || 'Gửi lại mã'}
                </button>
              )}
            </div>
          </div>

          <div className="border-border border-t pt-4">
            <h4 className="text-foreground text-xs font-semibold uppercase tracking-wider mb-2">
              {t('howToFindCode') || 'Cách để tìm mã xác thực của bạn:'}
            </h4>
            <ul className="text-subdued-text text-xs space-y-1.5 list-disc pl-4">
              <li>{t('checkEmailAddress') || 'Hãy kiểm tra lại địa chỉ email của bạn.'}</li>
              <li>
                {t('checkSpamFolder') ||
                  'Kiểm tra mục spam hoặc thư rác – mã xác thực có thể ở trong đó!'}
              </li>
              <li>
                {t('checkStorageSpace') || 'Đảm bảo hộp thư của bạn còn đủ dung lượng lưu trữ.'}
              </li>
              <li>
                {t('needHelp') || 'Cần trợ giúp?'}{' '}
                <button type="button" className="text-primary-green-strong hover:underline font-medium cursor-pointer">
                  {t('clickHere') || 'Bấm vào đây'}
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
