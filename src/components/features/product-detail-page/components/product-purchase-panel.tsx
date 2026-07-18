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
    <div className="bg-surface flex flex-col gap-5 rounded-lg border border-border/60 p-5 shadow-sm dark:border-border/40">
      {/* Inventory & Shipping Info */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center gap-2">
          {isOutOfStock ? (
            <AlertTriangle className="text-destructive h-4 w-4" />
          ) : (
            <PackageOpen className="text-success h-4 w-4" />
          )}
          <span
            className={`text-sm font-semibold ${
              isOutOfStock
                ? 'text-destructive dark:text-destructive-strong'
                : isLowStock
                  ? 'text-warning-strong dark:text-warning-strong'
                  : 'text-success-strong'
            }`}
          >
            {inventory.statusLabel} ({inventory.available} {unit} {t('inStock').toLowerCase()})
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm text-content dark:text-content">
          <Calendar className="h-4 w-4 text-content-subtle" />
          <span>{shipping.label}</span>
        </div>
      </div>

      <hr className="border-border/60 dark:border-border/40" />

      {/* Quantity Selector */}
      <div className="flex flex-col gap-2">
        <label
          htmlFor="purchase-qty-input"
          className="text-sm font-medium text-content dark:text-content"
        >
          {t('buyQuantity')} ({unit})
        </label>

        <div className="flex items-center gap-3">
          <div className="flex items-center overflow-hidden rounded border border-outline-strong dark:border-outline-strong">
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={quantity <= purchase.minQuantity || isOutOfStock}
              onClick={handleDecrement}
              className="flex h-10 w-10 items-center justify-center bg-surface-subtle text-content transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50 dark:bg-surface-muted dark:text-content dark:hover:bg-surface-control-hover"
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
              className="bg-surface text-foreground h-10 w-16 [appearance:textfield] border-x border-outline-strong text-center font-medium focus:outline-none dark:border-outline-strong [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            <button
              type="button"
              aria-label="Increase quantity"
              disabled={quantity >= purchase.maxQuantity || isOutOfStock}
              onClick={handleIncrement}
              className="flex h-10 w-10 items-center justify-center bg-surface-subtle text-content transition-colors hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50 dark:bg-surface-muted dark:text-content dark:hover:bg-surface-control-hover"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <span className="text-xs text-content-muted">
            {t('moqLabel', { count: `${purchase.minQuantity} ${unit}` })}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <form onSubmit={handleSendInquiry} className="mt-2 flex flex-col gap-3">
        <button
          type="submit"
          disabled={isOutOfStock}
          className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded bg-primary-green-strong font-semibold text-on-color transition-all hover:bg-primary-green-active active:bg-primary-green-deep hover:shadow disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:shadow-none"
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
          className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded border border-outline-strong font-semibold text-content-strong transition-colors hover:bg-surface-subtle disabled:cursor-not-allowed disabled:opacity-50 dark:border-outline-strong dark:text-content dark:hover:bg-surface-muted/40"
        >
          {t('contactSupplier')}
        </button>
      </form>

      {/* Success Feedback message */}
      {inquiryStatus === 'success' && (
        <div className="border-success-border bg-success-soft animate-fadeIn flex items-start gap-2 rounded border p-3">
          <CheckCircle2 className="text-success mt-0.5 h-5 w-5 shrink-0" />
          <span className="text-success-strong text-xs font-medium">
            {t('inquirySuccess')}
          </span>
        </div>
      )}
    </div>
  )
}
