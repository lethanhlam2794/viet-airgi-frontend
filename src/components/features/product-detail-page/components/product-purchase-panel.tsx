'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Plus, Minus, Mail, Calendar, PackageOpen, CheckCircle2, AlertTriangle } from 'lucide-react'

interface ProductPurchasePanelProps {
  purchase: {
    minQuantity: number
    maxQuantity: number
    step: number
  }
  inventory: {
    available: number
    status: 'in_stock' | 'low_stock' | 'out_of_stock'
    statusLabel: string
  }
  shipping: {
    isFree: boolean
    estimatedDays: number
    label: string
  }
  unit: string
}

export function ProductPurchasePanel({
  purchase,
  inventory,
  shipping,
  unit,
}: ProductPurchasePanelProps) {
  const t = useTranslations('productDetail')
  const [quantity, setQuantity] = useState(purchase.minQuantity)
  const [inquiryStatus, setInquiryStatus] = useState<'idle' | 'success' | 'error'>('idle')

  const handleIncrement = () => {
    setQuantity((prev) => {
      const next = prev + purchase.step
      return next <= purchase.maxQuantity ? next : prev
    })
  }

  const handleDecrement = () => {
    setQuantity((prev) => {
      const next = prev - purchase.step
      return next >= purchase.minQuantity ? next : prev
    })
  }

  const handleInputChange = (val: string) => {
    const parsed = parseInt(val, 10)
    if (isNaN(parsed)) return

    // Clamp to bounds
    let clamped = Math.max(purchase.minQuantity, Math.min(purchase.maxQuantity, parsed))
    // Align with step
    const remainder = (clamped - purchase.minQuantity) % purchase.step
    if (remainder !== 0) {
      clamped = clamped - remainder
    }
    setQuantity(clamped)
  }

  const handleSendInquiry = (e: React.FormEvent) => {
    e.preventDefault()
    // Mock B2B RFQ submission
    setInquiryStatus('success')
    setTimeout(() => {
      setInquiryStatus('idle')
    }, 4000)
  }

  const isOutOfStock = inventory.status === 'out_of_stock'
  const isLowStock = inventory.status === 'low_stock'

  return (
    <div className="bg-surface flex flex-col gap-5 rounded-lg border border-neutral-200/60 p-5 shadow-sm dark:border-neutral-800/40">
      {/* Inventory & Shipping Info */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center gap-2">
          {isOutOfStock ? (
            <AlertTriangle className="h-4 w-4 text-red-500" />
          ) : (
            <PackageOpen className="h-4 w-4 text-green-600" />
          )}
          <span
            className={`text-sm font-semibold ${
              isOutOfStock
                ? 'text-red-600 dark:text-red-400'
                : isLowStock
                  ? 'text-amber-800 dark:text-amber-300'
                  : 'text-green-700 dark:text-green-400'
            }`}
          >
            {inventory.statusLabel} ({inventory.available} {unit} {t('inStock').toLowerCase()})
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-300">
          <Calendar className="h-4 w-4 text-neutral-400" />
          <span>{shipping.label}</span>
        </div>
      </div>

      <hr className="border-neutral-200/60 dark:border-neutral-800/40" />

      {/* Quantity Selector */}
      <div className="flex flex-col gap-2">
        <label
          htmlFor="purchase-qty-input"
          className="text-sm font-medium text-neutral-700 dark:text-neutral-300"
        >
          {t('buyQuantity')} ({unit})
        </label>

        <div className="flex items-center gap-3">
          <div className="flex items-center overflow-hidden rounded border border-neutral-300 dark:border-neutral-700">
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={quantity <= purchase.minQuantity || isOutOfStock}
              onClick={handleDecrement}
              className="flex h-10 w-10 items-center justify-center bg-neutral-50 text-neutral-600 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700"
            >
              <Minus className="h-4 w-4" />
            </button>
            <input
              id="purchase-qty-input"
              type="number"
              min={purchase.minQuantity}
              max={purchase.maxQuantity}
              step={purchase.step}
              value={quantity}
              disabled={isOutOfStock}
              onChange={(e) => handleInputChange(e.target.value)}
              className="bg-surface text-foreground h-10 w-16 [appearance:textfield] border-x border-neutral-300 text-center font-medium focus:outline-none dark:border-neutral-700 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            <button
              type="button"
              aria-label="Increase quantity"
              disabled={quantity >= purchase.maxQuantity || isOutOfStock}
              onClick={handleIncrement}
              className="flex h-10 w-10 items-center justify-center bg-neutral-50 text-neutral-600 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <span className="text-xs text-neutral-500">
            {t('moqLabel', { count: `${purchase.minQuantity} ${unit}` })}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <form onSubmit={handleSendInquiry} className="mt-2 flex flex-col gap-3">
        <button
          type="submit"
          disabled={isOutOfStock}
          className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded bg-red-700 font-semibold text-white transition-all hover:bg-red-800 hover:shadow disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:shadow-none"
        >
          <Mail className="h-4 w-4" />
          {t('sendInquiry')}
        </button>

        <button
          type="button"
          disabled={isOutOfStock}
          onClick={() => {
            setInquiryStatus('success')
            setTimeout(() => setInquiryStatus('idle'), 4000)
          }}
          className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded border border-neutral-300 font-semibold text-neutral-800 transition-colors hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-800/40"
        >
          {t('contactSupplier')}
        </button>
      </form>

      {/* Success Feedback message */}
      {inquiryStatus === 'success' && (
        <div className="animate-fadeIn flex items-start gap-2 rounded border border-green-200 bg-green-50 p-3 dark:border-green-800/40 dark:bg-green-950/40">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
          <span className="text-xs font-medium text-green-800 dark:text-green-200">
            {t('inquirySuccess')}
          </span>
        </div>
      )}
    </div>
  )
}
