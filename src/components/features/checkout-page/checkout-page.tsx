'use client'

import React, { useState, useCallback } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useTranslations } from 'next-intl'
import { ShoppingCart, AlertTriangle, CheckCircle2, Clock, XCircle, Copy, MapPin, Package, CreditCard, ChevronRight, ChevronLeft, Pencil, ShieldCheck } from 'lucide-react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { BackButton } from '@/components/shared/back-button'
import { EmptyState } from '@/components/shared/empty-state'
import { AddressCard } from '@/components/shared/address-card'
import { AlertMessage } from '@/components/shared/alert-message'
import { createId } from '@/lib/id-generator'
import { selectSelectedCartItems, selectSelectedItemCount } from '@/store/cart/cart-selectors'
import { cartCleared } from '@/store/cart/cart-slice'
import { resolveCartViewModel } from '@/components/features/cart-page/data/cart-data'
import { getCheckoutAdapter } from '@/services/checkout/checkout-adapter'
import { useSessionStorage } from '@/hooks/use-session-storage'
import type { CheckoutResult, CODResult, QRResult } from '@/services/checkout/checkout-types'
import type { SavedAddress } from './data/address-store'
import { loadAddresses } from './data/address-store'
import { AddressDialog } from './address-dialog'

type Step = 'address' | 'payment'

export function CheckoutPage() {
  const cartItems = useSelector(selectSelectedCartItems)
  const cartItemCount = useSelector(selectSelectedItemCount)
  const dispatch = useDispatch()
  const cartVm = resolveCartViewModel(cartItems)
  const t = useTranslations('checkout')

  const [step, setStep] = useSessionStorage<Step>('vietagri-checkout-step', 'address')
  const [selectedAddress, setSelectedAddress] = useSessionStorage<SavedAddress | null>('vietagri-checkout-address', () => {
    const addresses = loadAddresses()
    return addresses.length > 0 ? addresses[0] : null
  })
  const [addressDialogOpen, setAddressDialogOpen] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'qr'>('cod')

  const [checkoutState, setCheckoutState] = useState<'idle' | 'processing' | 'result'>('idle')
  const [checkoutResult, setCheckoutResult] = useState<CheckoutResult | null>(null)
  const [qrStatus, setQrStatus] = useState<QRResult | null>(null)
  const [isPolling, setIsPolling] = useState(false)

  const handleSelectAddress = useCallback((addr: SavedAddress) => {
    setSelectedAddress(addr)
  }, [setSelectedAddress])

  const handleNewOrder = useCallback(() => {
    setCheckoutState('idle')
    setCheckoutResult(null)
    setQrStatus(null)
    setStep('address')
    setSelectedAddress(null)
  }, [setStep, setSelectedAddress])

  const handlePollQR = useCallback(async (reference: string) => {
    if (isPolling) return
    setIsPolling(true)
    const adapter = getCheckoutAdapter()

    for (let i = 0; i < 12; i++) {
      const result = await adapter.checkQRStatus(reference)
      setQrStatus(result)
      if (result.status !== 'pending') {
        if (result.status === 'success') {
          dispatch(cartCleared())
          setStep('address')
          setSelectedAddress(null)
        }
        break
      }
      await new Promise((r) => setTimeout(r, 5000))
    }
    setIsPolling(false)
  }, [dispatch, isPolling, setStep, setSelectedAddress])

  const handlePlaceOrder = useCallback(async () => {
    if (!selectedAddress) return
    setCheckoutState('processing')

    const adapter = getCheckoutAdapter()
    const idempotencyKey = createId('ik', 10)

    try {
      const result = await adapter.createOrder({
        idempotencyKey,
        items: cartItems,
        shipping: {
          fullName: selectedAddress.fullName,
          phone: selectedAddress.phone,
          province: selectedAddress.province,
          district: selectedAddress.district,
          ward: selectedAddress.ward,
          address: selectedAddress.address,
          note: selectedAddress.note,
        },
        paymentMethod,
      })

      setCheckoutResult(result)
      setCheckoutState('result')

      if (result.type === 'cod' && result.status === 'accepted') {
        dispatch(cartCleared())
        setStep('address')
        setSelectedAddress(null)
      }
    } catch {
      setCheckoutResult({
        type: paymentMethod === 'qr' ? 'qr' : 'cod',
        reference: 'ERROR',
        status: paymentMethod === 'qr' ? 'error' : 'failed',
        message: t('genericError'),
        imageUrl: '',
        payload: '',
        transferReference: '',
        expiresAt: '',
      } as CheckoutResult)
      setCheckoutState('result')
    }
  }, [selectedAddress, paymentMethod, cartItems, dispatch, t, setStep, setSelectedAddress])

  if (cartVm.isEmpty && checkoutState === 'idle') {
    return (
      <div className="storefront-container">
        <EmptyState
          icon={<ShoppingCart className="h-16 w-16 text-content-subtle" aria-hidden="true" />}
          title={t('emptyTitle')}
          description={t('emptyDescription')}
        />
      </div>
    )
  }

  if (checkoutState === 'processing') {
    return (
      <div className="storefront-container py-16 text-center">
        <div className="animate-spin h-10 w-10 border-4 border-primary-green border-t-transparent rounded-full mx-auto mb-4" aria-hidden="true" />
        <p className="text-lg font-semibold text-content-strong">{t('processing')}</p>
      </div>
    )
  }

  if (checkoutState === 'result' && checkoutResult) {
    return (
      <div className="storefront-container py-6 md:py-10 max-w-lg mx-auto">
        <CheckoutResultView
          result={checkoutResult}
          qrStatus={qrStatus}
          onPollQR={handlePollQR}
          onNewOrder={handleNewOrder}
          t={t}
        />
      </div>
    )
  }

  return (
    <div className="storefront-container py-6 md:py-10 max-w-5xl mx-auto">
      <div className="flex flex-col gap-4 mb-6">
        <BackButton fallbackHref="/cart" label="Quay lại giỏ hàng" className="w-fit" />
        <h1 className="text-3xl font-extrabold text-content-strong tracking-tight">{t('title')}</h1>
      </div>

      {/* Progress Timeline Stepper */}
      <div className="relative flex items-center justify-between max-w-md mx-auto mb-10 mt-6 px-4">
        {/* Track Line */}
        <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-border -translate-y-1/2 z-0" />
        <div 
          className="absolute left-0 top-1/2 h-0.5 bg-primary-green -translate-y-1/2 z-0 transition-all duration-500" 
          style={{ width: step === 'payment' ? '100%' : '50%' }}
        />

        {/* Step 1 */}
        <button
          type="button"
          onClick={() => setStep('address')}
          className="relative z-10 flex flex-col items-center gap-2 group cursor-pointer focus:outline-none"
        >
          <div className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-bold shadow-xs transition-all duration-300 ${
            step === 'payment' 
              ? 'bg-primary-green border-primary-green text-white scale-105' 
              : 'bg-surface border-primary-green text-primary-green-strong ring-4 ring-primary-green-soft'
          }`}>
            {step === 'payment' ? <CheckCircle2 className="h-5 w-5" /> : '1'}
          </div>
          <span className={`text-xs md:text-sm font-bold transition-colors ${
            step === 'payment' ? 'text-primary-green-strong' : 'text-primary-green-deep font-extrabold'
          }`}>
            {t('stepAddress')}
          </span>
        </button>

        {/* Step 2 */}
        <div className="relative z-10 flex flex-col items-center gap-2">
          <div className={`flex h-9 w-9 items-center justify-center rounded-full border-2 text-sm font-bold shadow-xs transition-all duration-300 ${
            step === 'payment' 
              ? 'bg-surface border-primary-green text-primary-green-strong ring-4 ring-primary-green-soft scale-105' 
              : 'bg-surface border-border text-content-subtle'
          }`}>
            2
          </div>
          <span className={`text-xs md:text-sm font-bold transition-colors ${
            step === 'payment' ? 'text-primary-green-deep font-extrabold' : 'text-content-subtle'
          }`}>
            {t('stepPayment')}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 lg:gap-10">
        <div className="space-y-6">
          {step === 'address' && (
            <AddressStep
              selectedAddress={selectedAddress}
              onOpenDialog={() => setAddressDialogOpen(true)}
              onContinue={() => {
                if (selectedAddress) setStep('payment')
              }}
              t={t}
            />
          )}

          {step === 'payment' && (
            <PaymentStep
              selectedAddress={selectedAddress}
              paymentMethod={paymentMethod}
              onPaymentMethodChange={setPaymentMethod}
              onBack={() => setStep('address')}
              onPlaceOrder={handlePlaceOrder}
              t={t}
            />
          )}
        </div>

        <div className="lg:sticky lg:top-24 h-fit">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm space-y-4 transition-all duration-300 hover:shadow-md">
            <h3 className="font-bold text-content-strong text-base flex items-center gap-2.5 pb-3 border-b border-border/60">
              <Package className="h-5 w-5 text-content-subtle" />
              {t('orderSummary', { count: cartItemCount })}
            </h3>
            
            <div className="divide-y divide-border/60 max-h-[360px] overflow-y-auto pr-1">
              {cartVm.items.map((item) => (
                <div key={`${item.productId}-${item.variantId ?? 'default'}`} className="flex items-center gap-3 py-2.5 text-sm">
                  <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-surface-subtle border border-border/80 shadow-2xs">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-content-subtle">
                        <Package className="h-5 w-5" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-content-strong font-semibold truncate leading-tight">{item.title}</p>
                    <p className="text-xs text-content-muted mt-0.5 font-medium">x{item.quantity}</p>
                  </div>
                  <span className="font-bold text-secondary-gold tabular-nums shrink-0 ml-1">{item.formattedPrice}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-dashed border-border/85 pt-4 flex items-center justify-between">
              <span className="font-bold text-content-strong">{t('subtotal')}</span>
              <span className="text-xl font-extrabold text-secondary-gold tabular-nums">{cartVm.formattedSubtotal}</span>
            </div>

            {cartVm.hasErrors && (
              <div className="flex items-center gap-2 text-xs font-semibold text-warning-strong bg-amber-50 dark:bg-amber-950/20 px-2.5 py-1.5 rounded-lg border border-amber-200/50">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{t('needReview')}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <AddressDialog
        open={addressDialogOpen}
        onOpenChange={setAddressDialogOpen}
        selectedId={selectedAddress?.id ?? null}
        onSelect={handleSelectAddress}
      />
    </div>
  )
}

function AddressStep({
  selectedAddress,
  onOpenDialog,
  onContinue,
  t,
}: {
  selectedAddress: SavedAddress | null
  onOpenDialog: () => void
  onContinue: () => void
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  t: any
}) {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <section className="rounded-2xl border border-border bg-surface p-6 shadow-xs space-y-5 hover:shadow-md transition-all duration-300">
        <h2 className="text-lg md:text-xl font-extrabold text-content-strong flex items-center gap-2.5 tracking-tight border-b border-border/60 pb-3.5">
          <MapPin className="h-5.5 w-5.5 text-primary-green" />
          {t('addressTitle')}
        </h2>

        {selectedAddress ? (
          <AddressCard address={selectedAddress} selected onEdit={onOpenDialog} />
        ) : (
          <div 
            onClick={onOpenDialog}
            className="flex flex-col items-center justify-center border-2 border-dashed border-border/70 rounded-2xl py-10 px-4 text-center bg-surface-subtle/30 space-y-3 hover:bg-surface-subtle/50 hover:border-primary-green/50 hover:shadow-2xs transition-all duration-300 cursor-pointer group"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface border border-border shadow-3xs group-hover:scale-105 transition-transform duration-200">
              <MapPin className="h-6 w-6 text-primary-green" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-bold text-content-strong">{t('noAddress')}</p>
              <p className="text-xs text-content-muted mt-1">Vui lòng thêm địa chỉ giao hàng mới để đặt hàng</p>
            </div>
          </div>
        )}

        <Button
          variant="outline"
          className="w-full rounded-xl py-5 h-11 border-primary-green/20 hover:border-primary-green text-primary-green hover:bg-primary-green-soft/30 font-semibold shadow-2xs transition-all duration-200"
          onClick={onOpenDialog}
        >
          <Pencil className="h-4 w-4 mr-1.5" />
          {selectedAddress ? t('changeAddress') : t('addAddress')}
        </Button>
      </section>

      <Button
        className="w-full rounded-xl bg-gradient-to-r from-primary-green to-primary-green-strong text-white font-bold py-6 hover:shadow-lg hover:brightness-105 transition-all duration-200 group/btn"
        size="lg"
        disabled={!selectedAddress}
        onClick={onContinue}
      >
        <span>{t('continueToPayment')}</span>
        <ChevronRight className="h-4 w-4 ml-1 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
      </Button>
    </div>
  )
}

function PaymentStep({
  selectedAddress,
  paymentMethod,
  onPaymentMethodChange,
  onBack,
  onPlaceOrder,
  t,
}: {
  selectedAddress: SavedAddress | null
  paymentMethod: 'cod' | 'qr'
  onPaymentMethodChange: (method: 'cod' | 'qr') => void
  onBack: () => void
  onPlaceOrder: () => void
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  t: any
}) {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      {selectedAddress && (
        <AddressCard address={selectedAddress} variant="compact" onEdit={onBack} />
      )}

      <section className="rounded-2xl border border-border bg-surface p-6 shadow-xs space-y-5 hover:shadow-md transition-all duration-300">
        <h2 className="text-lg md:text-xl font-extrabold text-content-strong flex items-center gap-2.5 tracking-tight border-b border-border/60 pb-3.5">
          <CreditCard className="h-5.5 w-5.5 text-primary-green" />
          {t('paymentTitle')}
        </h2>

        <RadioGroup value={paymentMethod} onValueChange={(v) => onPaymentMethodChange(v as 'cod' | 'qr')} className="grid gap-3">
          <label className={`flex items-start gap-4 rounded-xl border p-4 cursor-pointer transition-all duration-300 hover:shadow-sm ${paymentMethod === 'cod' ? 'border-primary-green bg-primary-green-soft/10 ring-1 ring-primary-green' : 'border-border bg-surface-subtle/20 hover:border-primary-green/45'}`}>
            <RadioGroupItem value="cod" className="mt-1" />
            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm text-content-strong">{t('codLabel')}</p>
              <p className="text-xs text-content-muted mt-1 leading-normal">{t('codDescription')}</p>
            </div>
          </label>

          <label className={`flex items-start gap-4 rounded-xl border p-4 cursor-pointer transition-all duration-300 hover:shadow-sm ${paymentMethod === 'qr' ? 'border-primary-green bg-primary-green-soft/10 ring-1 ring-primary-green' : 'border-border bg-surface-subtle/20 hover:border-primary-green/45'}`}>
            <RadioGroupItem value="qr" className="mt-1" />
            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm text-content-strong">{t('qrLabel')}</p>
              <p className="text-xs text-content-muted mt-1 leading-normal">{t('qrDescription')}</p>
            </div>
          </label>
        </RadioGroup>

        <AlertMessage variant="warning" className="rounded-xl mt-4">
          {t('demoWarning')}
        </AlertMessage>
      </section>

      <div className="flex gap-4">
        <Button variant="outline" size="lg" className="flex-1 rounded-xl py-6 font-semibold border-border hover:bg-surface-muted text-content-muted" onClick={onBack}>
          <ChevronLeft className="h-4 w-4 mr-1" />
          {t('back')}
        </Button>
        <Button 
          size="lg" 
          className="flex-1 rounded-xl bg-gradient-to-r from-primary-green to-primary-green-strong text-white font-bold py-6 hover:shadow-lg hover:brightness-105 active:scale-98 transition-all duration-200 group/btn" 
          disabled={!selectedAddress} 
          onClick={onPlaceOrder}
        >
          <span>{t('placeOrder')}</span>
          <ChevronRight className="h-4 w-4 ml-1 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
        </Button>
      </div>
    </div>
  )
}

function CheckoutResultView({
  result,
  qrStatus: latestQrStatus,
  onPollQR,
  onNewOrder,
  t,
}: {
  result: CheckoutResult
  qrStatus: QRResult | null
  onPollQR: (reference: string) => void
  onNewOrder: () => void
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  t: any
}) {
  const [copiedRef, setCopiedRef] = useState(false)
  const [copiedAcc, setCopiedAcc] = useState(false)

  const handleCopy = (text: string, type: 'ref' | 'acc') => {
    navigator.clipboard?.writeText(text)
    if (type === 'ref') {
      setCopiedRef(true)
      setTimeout(() => setCopiedRef(false), 2000)
    } else {
      setCopiedAcc(true)
      setTimeout(() => setCopiedAcc(false), 2000)
    }
  }

  const qr = result.type === 'qr' ? (result as QRResult) : null
  const displayStatus = qr ? (latestQrStatus || qr) : null

  const isSuccess = (result.type === 'cod' && (result as CODResult).status === 'accepted') || 
                    (result.type === 'qr' && displayStatus?.status === 'success')

  const reference = result.type === 'cod' ? (result as CODResult).reference : (displayStatus?.reference || '')

  if (isSuccess) {
    const paymentMethodText = result.type === 'cod' ? t('codLabel') : t('qrLabel')
    const message = result.type === 'cod' ? (result as CODResult).message : t('qrSuccess')

    return (
      <div className="rounded-2xl border border-border bg-surface p-8 shadow-lg text-center space-y-6 max-w-md mx-auto my-6 animate-in fade-in zoom-in duration-300">
        {/* Celebration Checkmark with Ripple */}
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/20 border-4 border-emerald-100 dark:border-emerald-900/50 shadow-md relative">
          <div className="absolute inset-0 rounded-full bg-emerald-100/40 animate-ping opacity-45" style={{ animationDuration: '2.5s' }} />
          <CheckCircle2 className="h-12 w-12 text-emerald-600 dark:text-emerald-400 relative z-10" />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-black text-emerald-700 dark:text-emerald-400 tracking-tight">
            {result.type === 'cod' ? t('orderSuccess') : t('qrSuccess')}
          </h2>
          <p className="text-xs text-content-muted max-w-xs mx-auto leading-relaxed">
            {message || 'Đơn hàng của bạn đã được ghi nhận thành công trên hệ thống.'}
          </p>
        </div>

        {/* Receipt Voucher */}
        <div className="rounded-xl border border-border bg-surface-subtle p-5 text-left space-y-3.5 text-xs shadow-2xs">
          <h3 className="font-bold text-content-strong text-sm border-b border-border/80 pb-2 flex items-center justify-between">
            <span>Chi tiết đơn hàng</span>
            <span className="text-xs font-normal text-content-muted">Hóa đơn điện tử</span>
          </h3>

          <div className="flex justify-between items-center gap-2">
            <span className="text-content-muted">Mã đơn hàng:</span>
            <span className="font-mono font-bold text-content-strong">{reference}</span>
          </div>

          <div className="flex justify-between items-center gap-2">
            <span className="text-content-muted">Hình thức thanh toán:</span>
            <span className="font-bold text-content-strong text-right">{paymentMethodText}</span>
          </div>

          <div className="flex justify-between items-center gap-2">
            <span className="text-content-muted">Thời gian đặt:</span>
            <span className="font-semibold text-content-strong text-right">
              {new Date().toLocaleString('vi-VN')}
            </span>
          </div>

          <div className="flex justify-between items-center gap-2 border-t border-border/50 pt-3">
            <span className="text-content-muted">Trạng thái đơn:</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Đã ghi nhận
            </span>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <p className="text-xs text-content-muted italic">
            Cảm ơn bạn đã đồng hành cùng nông sản Việt sạch tại VietAgri!
          </p>
          <Button 
            className="w-full rounded-xl py-6 font-bold bg-gradient-to-r from-primary-green to-primary-green-strong hover:brightness-105 active:scale-98 transition-all shadow-sm" 
            onClick={onNewOrder}
          >
            {t('newOrder')}
          </Button>
        </div>
      </div>
    )
  }

  // Handle failure case for COD
  if (result.type === 'cod') {
    const codResult = result as CODResult
    return (
      <div className="rounded-2xl border border-border/80 bg-surface p-8 shadow-md text-center space-y-6 max-w-md mx-auto my-6 animate-in fade-in zoom-in duration-300">
        <div className="space-y-4">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-destructive-soft text-destructive border border-destructive-border/20 shadow-xs">
            <XCircle className="h-12 w-12" aria-hidden="true" />
          </div>
          <h2 className="text-2xl font-black text-destructive-strong tracking-tight">{t('orderFailed')}</h2>
        </div>
        <div className="space-y-2">
          <p className="text-content text-sm leading-relaxed">{codResult.message}</p>
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-subtle border border-border/80 text-xs font-semibold text-content-muted">
            <span>Mã đơn hàng:</span>
            <code className="text-content-strong bg-surface px-1.5 py-0.5 rounded font-mono">{codResult.reference}</code>
          </div>
        </div>
        <Button className="w-full rounded-xl py-6 font-bold bg-gradient-to-r from-primary-green to-primary-green-strong hover:brightness-105 active:scale-98 transition-all" onClick={onNewOrder}>{t('newOrder')}</Button>
      </div>
    )
  }

  // Handle non-success cases for QR payment (pending, expired, error)
  const displayQr = displayStatus!
  let StatusIcon: React.ReactNode = null
  let statusBadgeStyle = ''
  switch (displayQr.status) {
  case 'pending': 
    StatusIcon = <Clock className="h-9 w-9 text-amber-500 animate-pulse" aria-hidden="true" />
    statusBadgeStyle = 'bg-amber-50 text-amber-700 border-amber-200/60 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/40'
    break
  case 'expired': 
    StatusIcon = <XCircle className="h-9 w-9 text-destructive" aria-hidden="true" />
    statusBadgeStyle = 'bg-red-50 text-red-700 border-red-200/60 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/40'
    break
  case 'error': 
  default:
    StatusIcon = <XCircle className="h-9 w-9 text-destructive" aria-hidden="true" />
    statusBadgeStyle = 'bg-red-50 text-red-700 border-red-200/60 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/40'
    break
  }

  const statusTitle = {
    pending: t('qrPending'),
    expired: t('qrExpired'),
    error: t('qrError'),
  }[displayQr.status as 'pending' | 'expired' | 'error'] || t('qrError')

  return (
    <div className="rounded-2xl border border-border bg-surface p-6 md:p-8 shadow-md space-y-6 max-w-md mx-auto my-4 animate-in fade-in zoom-in duration-300">
      <style>{`
        @keyframes scan {
          0%, 100% { top: 0px; }
          50% { top: 192px; }
        }
        .animate-scan {
          animation: scan 2.5s infinite linear;
        }
      `}</style>

      {/* Header Status */}
      <div className={`flex items-center gap-3.5 p-4 rounded-xl border ${statusBadgeStyle}`}>
        {StatusIcon}
        <div className="text-left">
          <h2 className="font-extrabold text-sm md:text-base tracking-tight uppercase leading-tight">{statusTitle}</h2>
          {displayQr.status === 'pending' && (
            <p className="text-xs opacity-90 mt-0.5">Vui lòng hoàn thành chuyển khoản để xác nhận đơn.</p>
          )}
        </div>
      </div>

      {/* QR Code Graphic container */}
      {displayQr.status === 'pending' && (
        <div className="relative mx-auto w-52 h-52 bg-white border border-border rounded-2xl p-4 flex items-center justify-center shadow-xs overflow-hidden group">
          <div className="absolute left-0 right-0 h-0.5 bg-primary-green opacity-70 animate-scan z-10" />
          <svg className="w-full h-full text-content-strong opacity-90" viewBox="0 0 100 100" fill="currentColor">
            <rect x="5" y="5" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="5" />
            <rect x="12" y="12" width="14" height="14" />
            <rect x="67" y="5" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="5" />
            <rect x="74" y="12" width="14" height="14" />
            <rect x="5" y="67" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="5" />
            <rect x="12" y="74" width="14" height="14" />
            <rect x="42" y="10" width="8" height="8" />
            <rect x="52" y="18" width="6" height="8" />
            <rect x="42" y="28" width="16" height="8" />
            <rect x="70" y="45" width="8" height="8" />
            <rect x="84" y="52" width="10" height="8" />
            <rect x="48" y="42" width="8" height="14" />
            <rect x="42" y="67" width="8" height="8" />
            <rect x="55" y="72" width="16" height="8" />
            <rect x="45" y="84" width="8" height="8" />
            <rect x="62" y="85" width="18" height="8" />
            <rect x="82" y="75" width="8" height="12" />
          </svg>
        </div>
      )}

      {/* Invoice Card Details */}
      <div className="rounded-xl border border-border bg-surface-subtle p-5 text-left space-y-4 text-sm shadow-2xs">
        <h3 className="font-bold text-content-strong border-b border-border/85 pb-2">{t('transferInfo')}</h3>
        
        <div className="space-y-3.5">
          <div className="flex justify-between items-start gap-2">
            <span className="text-content-muted text-xs">Ngân hàng:</span>
            <span className="font-bold text-content-strong text-right">VietAgri Demo Bank</span>
          </div>

          <div className="flex justify-between items-start gap-2">
            <span className="text-content-muted text-xs">Số tài khoản:</span>
            <div className="flex items-center gap-1.5">
              <span className="font-bold font-mono text-content-strong">1900 8888 9999</span>
              <button
                type="button"
                className={`text-xs px-2 py-0.5 rounded font-semibold transition-all duration-200 ${
                  copiedAcc 
                    ? 'bg-success/10 text-success border border-success/20' 
                    : 'bg-surface hover:bg-surface-muted text-primary-green hover:text-primary-green-strong border border-border'
                }`}
                onClick={() => handleCopy('1900 8888 9999', 'acc')}
              >
                {copiedAcc ? 'Đã chép' : 'Sao chép'}
              </button>
            </div>
          </div>

          <div className="flex justify-between items-start gap-2">
            <span className="text-content-muted text-xs">Chủ tài khoản:</span>
            <span className="font-bold text-content-strong text-right text-xs">CTY CP E - GFC HOLDING VN</span>
          </div>

          <div className="flex justify-between items-start gap-2 border-t border-border/50 pt-3">
            <span className="text-content-muted text-xs">Nội dung CK:</span>
            <div className="flex items-center gap-1.5">
              <code className="bg-surface px-2 py-0.5 rounded font-mono font-bold text-primary-green-strong border border-primary-green-border/20">
                {displayQr.transferReference}
              </code>
              <button
                type="button"
                className={`text-xs px-2 py-0.5 rounded font-semibold transition-all duration-200 ${
                  copiedRef 
                    ? 'bg-success/10 text-success border border-success/20' 
                    : 'bg-surface hover:bg-surface-muted text-primary-green hover:text-primary-green-strong border border-border'
                }`}
                onClick={() => handleCopy(displayQr.transferReference, 'ref')}
              >
                {copiedRef ? 'Đã chép' : 'Sao chép'}
              </button>
            </div>
          </div>

          <div className="flex justify-between items-start gap-2 border-t border-border/50 pt-3">
            <span className="text-content-muted text-xs">Trạng thái:</span>
            <span className="font-bold capitalize text-primary-green-strong">{displayQr.status}</span>
          </div>

          {displayQr.expiresAt && displayQr.status === 'pending' && (
            <div className="flex justify-between items-start gap-2 border-t border-border/50 pt-3 text-xs text-content-muted">
              <span>Hết hạn chuyển khoản:</span>
              <span className="font-semibold text-content-strong">
                {new Date(displayQr.expiresAt).toLocaleTimeString('vi-VN')}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Buttons */}
      <div className="flex flex-col gap-2">
        {displayQr.status === 'pending' && (
          <Button 
            className="w-full rounded-xl bg-gradient-to-r from-primary-green to-primary-green-strong font-bold py-6 hover:shadow-md transition-all duration-200" 
            onClick={() => onPollQR(reference)}
          >
            {t('checkStatus')}
          </Button>
        )}

        <Button 
          variant="outline" 
          className="w-full rounded-xl py-6 font-semibold border-border hover:bg-surface-muted text-content-muted" 
          onClick={onNewOrder}
        >
          {t('newOrder')}
        </Button>
      </div>
    </div>
  )
}

