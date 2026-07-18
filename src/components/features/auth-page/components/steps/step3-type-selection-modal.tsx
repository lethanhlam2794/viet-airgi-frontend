'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { X } from 'lucide-react'

interface Step3TypeSelectionModalProps {
  onClose: () => void
  onSelectType: (type: 'business' | 'individual') => void
  isSubmitting?: boolean
}

export function Step3TypeSelectionModal({
  onClose,
  onSelectType,
  isSubmitting,
}: Step3TypeSelectionModalProps) {
  const t = useTranslations('auth')
  const [selectedType, setSelectedType] = useState<'business' | 'individual' | null>(null)

  const handleContinue = () => {
    if (selectedType) {
      onSelectType(selectedType)
    }
  }

  useEffect(() => {
    const handleKeyDown = (e: any) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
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
              {t('registerAsBuyer') || 'Đăng ký làm người mua'}
            </h3>
            <p className="text-subdued-text text-sm">
              {t('chooseBuyerTypeDesc') || 'Chọn loại người mua để nhận kết quả phù hợp:'}
            </p>
          </div>

          <div className="space-y-3">
            {/* Business Option */}
            <label
              className={`border-border hover:border-primary-green-strong flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-all ${
                selectedType === 'business'
                  ? 'border-primary-green-strong bg-primary-green-soft ring-primary-green/20 ring-1'
                  : 'bg-surface'
              }`}
            >
              <input
                type="radio"
                name="buyerType"
                value="business"
                checked={selectedType === 'business'}
                onChange={() => setSelectedType('business')}
                disabled={isSubmitting}
                className="text-primary-green-strong focus:ring-primary-green-strong mt-1 h-4 w-4 cursor-pointer"
              />
              <div className="space-y-0.5">
                <span className="text-foreground text-sm font-semibold block">
                  {t('businessBuyer') || 'Người mua hàng doanh nghiệp'}
                </span>
                <span className="text-subdued-text text-xs leading-relaxed block">
                  {t('businessBuyerDesc') ||
                    'Dành cho hoạt động mua sắm kinh doanh, chẳng hạn như bán lại, sản xuất hoặc nhu cầu vận hành.'}
                </span>
              </div>
            </label>

            {/* Individual Option */}
            <label
              className={`border-border hover:border-primary-green-strong flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-all ${
                selectedType === 'individual'
                  ? 'border-primary-green-strong bg-primary-green-soft ring-primary-green/20 ring-1'
                  : 'bg-surface'
              }`}
            >
              <input
                type="radio"
                name="buyerType"
                value="individual"
                checked={selectedType === 'individual'}
                onChange={() => setSelectedType('individual')}
                disabled={isSubmitting}
                className="text-primary-green-strong focus:ring-primary-green-strong mt-1 h-4 w-4 cursor-pointer"
              />
              <div className="space-y-0.5">
                <span className="text-foreground text-sm font-semibold block">
                  {t('individualBuyer') || 'Người mua cá nhân'}
                </span>
                <span className="text-subdued-text text-xs leading-relaxed block">
                  {t('individualBuyerDesc') ||
                    'Dành cho các giao dịch mua lẻ, chẳng hạn như sử dụng cá nhân hoặc gia đình.'}
                </span>
              </div>
            </label>
          </div>

          <button
            type="button"
            onClick={handleContinue}
            disabled={!selectedType || isSubmitting}
            className={`w-full rounded-md py-2.5 text-sm font-semibold transition-all cursor-pointer ${
              selectedType
                ? 'bg-primary-green-strong text-on-color hover:bg-primary-green-active active:bg-primary-green-deep'
                : 'bg-muted text-muted-foreground cursor-not-allowed opacity-60'
            }`}
          >
            {t('continue') || 'Tiếp tục'}
          </button>

          <div className="text-center pt-2">
            <button
              type="button"
              className="text-subdued-text hover:text-primary-green-strong text-xs transition-colors cursor-pointer"
            >
              {t('supplierRegisterLink') || 'Đăng ký nhà cung cấp? Bấm vào đây'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
