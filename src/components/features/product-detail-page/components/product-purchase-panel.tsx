'use client'

import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { useTranslations } from 'next-intl'
import { Plus, Minus, Mail, Calendar, PackageOpen, AlertTriangle, ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { itemAdded } from '@/store/cart/cart-slice'
import { AlertMessage } from '@/components/shared/alert-message'

interface ProductPurchasePanelProps {
  productId: string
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
  productId,
  purchase,
  inventory,
  shipping,
  unit,
}: ProductPurchasePanelProps) {
  const t = useTranslations('productDetail')
  const dispatch = useDispatch()
  const [quantity, setQuantity] = useState(purchase.minQuantity)
  const [inquiryStatus, setInquiryStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [addedFeedback, setAddedFeedback] = useState(false)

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

    let clamped = Math.max(purchase.minQuantity, Math.min(purchase.maxQuantity, parsed))
    const remainder = (clamped - purchase.minQuantity) % purchase.step
    if (remainder !== 0) {
      clamped = clamped - remainder
    }
    setQuantity(clamped)
  }

  const handleAddToCart = () => {
    if (isOutOfStock) return
    dispatch(itemAdded({ productId, quantity }))
    setAddedFeedback(true)
    setTimeout(() => setAddedFeedback(false), 2500)
  }

  const handleSendInquiry = (e: React.FormEvent) => {
    e.preventDefault()
    setInquiryStatus('success')
    setTimeout(() => {
      setInquiryStatus('idle')
    }, 4000)
  }

  const isOutOfStock = inventory.status === 'out_of_stock'
  const isLowStock = inventory.status === 'low_stock'

  return (
    <div className="bg-surface flex flex-col gap-5 rounded-lg border border-border/60 p-5 shadow-sm dark:border-border/40">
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

      <div className="flex flex-col gap-2">
        <label
          htmlFor="purchase-qty-input"
          className="text-sm font-medium text-content dark:text-content"
        >
          {t('buyQuantity')} ({unit})
        </label>

        <div className="flex items-center gap-3">
          <div className="flex items-center overflow-hidden rounded border border-outline-strong dark:border-outline-strong">
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 rounded-none"
              aria-label="Giảm số lượng"
              disabled={quantity <= purchase.minQuantity || isOutOfStock}
              onClick={handleDecrement}
            >
              <Minus className="h-4 w-4" />
            </Button>
            <Input
              id="purchase-qty-input"
              type="number"
              min={purchase.minQuantity}
              max={purchase.maxQuantity}
              step={purchase.step}
              value={quantity}
              disabled={isOutOfStock}
              onChange={(e) => handleInputChange(e.target.value)}
              className="h-10 w-16 rounded-none border-x border-outline-strong text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 rounded-none"
              aria-label="Tăng số lượng"
              disabled={quantity >= purchase.maxQuantity || isOutOfStock}
              onClick={handleIncrement}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          <span className="text-xs text-content-muted">
            {t('moqLabel', { count: `${purchase.minQuantity} ${unit}` })}
          </span>
        </div>
      </div>

      <Button
        disabled={isOutOfStock}
        onClick={handleAddToCart}
        className="h-11 bg-secondary-gold hover:brightness-110 text-white font-semibold w-full"
        aria-live="polite"
      >
        <ShoppingCart className="h-4 w-4" />
        {t('addToCart') || 'Thêm vào giỏ'}
      </Button>

      {addedFeedback && (
        <AlertMessage variant="success">Đã thêm vào giỏ hàng</AlertMessage>
      )}

      <form onSubmit={handleSendInquiry} className="mt-2 flex flex-col gap-3">
        <Button
          type="submit"
          disabled={isOutOfStock}
          className="h-11 bg-primary-green-strong hover:bg-primary-green-active font-semibold w-full"
        >
          <Mail className="h-4 w-4" />
          {t('sendInquiry')}
        </Button>

        <Button
          type="button"
          variant="outline"
          disabled={isOutOfStock}
          className="h-11 font-semibold w-full"
          onClick={() => {
            setInquiryStatus('success')
            setTimeout(() => setInquiryStatus('idle'), 4000)
          }}
        >
          {t('contactSupplier')}
        </Button>
      </form>

      {inquiryStatus === 'success' && (
        <AlertMessage variant="success">{t('inquirySuccess')}</AlertMessage>
      )}
    </div>
  )
}
