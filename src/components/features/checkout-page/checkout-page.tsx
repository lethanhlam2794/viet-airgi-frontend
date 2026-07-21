'use client'

import React, { useState, useCallback } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useTranslations } from 'next-intl'
import { ShoppingCart, AlertTriangle, CheckCircle2, Clock, XCircle, Copy, MapPin, Package, CreditCard, ChevronRight, ChevronLeft, Pencil } from 'lucide-react'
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
    <div className="storefront-container py-6 md:py-10">
      <BackButton fallbackHref="/cart" label="Quay lại giỏ hàng" className="mb-4" />
      <h1 className="text-2xl font-bold text-content-strong mb-2">{t('title')}</h1>

      <div className="flex items-center gap-2 mb-8 text-sm">
        <Button
          variant="ghost"
          onClick={() => setStep('address')}
          className={`flex items-center gap-1.5 font-semibold transition-colors min-h-[44px] px-2 ${
            step === 'address' ? 'text-primary-green-strong' : step === 'payment' ? 'text-success cursor-pointer hover:text-success-strong' : 'text-content-muted'
          }`}
        >
          <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${
            step === 'address' ? 'bg-primary-green text-white' : step === 'payment' ? 'bg-success text-white' : 'bg-surface-subtle text-content-muted'
          }`}>
            {step === 'payment' ? <CheckCircle2 className="h-3.5 w-3.5" /> : '1'}
          </span>
          {t('stepAddress')}
        </Button>
        <ChevronRight className="h-4 w-4 text-content-subtle" />
        <span
          className={`flex items-center gap-1.5 font-semibold ${
            step === 'payment' ? 'text-primary-green-strong' : 'text-content-muted'
          }`}
        >
          <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${
            step === 'payment' ? 'bg-primary-green text-white' : 'bg-surface-subtle text-content-muted'
          }`}>2</span>
          {t('stepPayment')}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 lg:gap-10">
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

        <div className="lg:sticky lg:top-24 h-fit">
          <div className="rounded-lg border border-border bg-surface p-5 space-y-3">
            <h3 className="font-semibold text-content-strong text-sm flex items-center gap-2">
              <Package className="h-4 w-4 text-content-subtle" />
              {t('orderSummary', { count: cartItemCount })}
            </h3>
            <div className="divide-y divide-border max-h-[400px] overflow-y-auto">
              {cartVm.items.map((item) => (
                <div key={`${item.productId}-${item.variantId ?? 'default'}`} className="flex items-center gap-3 py-2 text-sm">
                  <span className="text-content-muted truncate flex-1">{item.title}</span>
                  <span className="font-medium tabular-nums shrink-0">x{item.quantity}</span>
                  <span className="font-semibold text-secondary-gold tabular-nums shrink-0">{item.formattedPrice}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-border pt-3 flex items-center justify-between">
              <span className="font-semibold text-content-strong">{t('subtotal')}</span>
              <span className="text-lg font-bold text-secondary-gold tabular-nums">{cartVm.formattedSubtotal}</span>
            </div>
            {cartVm.hasErrors && (
              <p className="text-xs text-warning-strong flex items-center gap-1">
                <AlertTriangle className="h-3 w-3" />
                {t('needReview')}
              </p>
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
    <div className="space-y-6">
      <section className="rounded-lg border border-border bg-surface p-5 space-y-4">
        <h2 className="text-lg font-semibold text-content-strong flex items-center gap-2">
          <MapPin className="h-5 w-5 text-primary-green" />
          {t('addressTitle')}
        </h2>

        {selectedAddress ? (
          <AddressCard address={selectedAddress} selected onEdit={onOpenDialog} />
        ) : (
          <div className="text-center py-8 space-y-3">
            <MapPin className="h-10 w-10 text-content-subtle mx-auto" aria-hidden="true" />
            <p className="text-sm text-content-muted">{t('noAddress')}</p>
          </div>
        )}

        <Button
          variant="outline"
          className="w-full"
          onClick={onOpenDialog}
        >
          <Pencil className="h-4 w-4 mr-1" />
          {selectedAddress ? t('changeAddress') : t('addAddress')}
        </Button>
      </section>

      <Button
        className="w-full"
        size="lg"
        disabled={!selectedAddress}
        onClick={onContinue}
      >
        {t('continueToPayment')}
        <ChevronRight className="h-4 w-4 ml-1" />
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
    <div className="space-y-6">
      {selectedAddress && (
        <AddressCard address={selectedAddress} variant="compact" onEdit={onBack} />
      )}

      <section className="rounded-lg border border-border bg-surface p-5 space-y-4">
        <h2 className="text-lg font-semibold text-content-strong flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-primary-green" />
          {t('paymentTitle')}
        </h2>

        <RadioGroup value={paymentMethod} onValueChange={(v) => onPaymentMethodChange(v as 'cod' | 'qr')}>
          <label className={`flex items-center gap-3 rounded-lg border p-4 cursor-pointer transition-colors hover:border-primary-green ${paymentMethod === 'cod' ? 'border-primary-green bg-primary-green-soft/20' : 'border-outline-strong'}`}>
            <RadioGroupItem value="cod" />
            <div>
              <p className="font-semibold text-sm">{t('codLabel')}</p>
              <p className="text-xs text-content-muted">{t('codDescription')}</p>
            </div>
          </label>

          <label className={`flex items-center gap-3 rounded-lg border p-4 cursor-pointer transition-colors hover:border-primary-green ${paymentMethod === 'qr' ? 'border-primary-green bg-primary-green-soft/20' : 'border-outline-strong'}`}>
            <RadioGroupItem value="qr" />
            <div>
              <p className="font-semibold text-sm">{t('qrLabel')}</p>
              <p className="text-xs text-content-muted">{t('qrDescription')}</p>
            </div>
          </label>
        </RadioGroup>

        <AlertMessage variant="warning">
          {t('demoWarning')}
        </AlertMessage>
      </section>

      <div className="flex gap-3">
        <Button variant="outline" size="lg" className="flex-1" onClick={onBack}>
          <ChevronLeft className="h-4 w-4 mr-1" />
          {t('back')}
        </Button>
        <Button size="lg" className="flex-1" disabled={!selectedAddress} onClick={onPlaceOrder}>
          {t('placeOrder')}
          <ChevronRight className="h-4 w-4 ml-1" />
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
  if (result.type === 'cod') {
    const codResult = result as CODResult
    return (
      <div className="text-center space-y-4">
        {codResult.status === 'accepted' ? (
          <>
            <CheckCircle2 className="h-16 w-16 text-success mx-auto" aria-hidden="true" />
            <h2 className="text-xl font-bold text-success-strong">{t('orderSuccess')}</h2>
          </>
        ) : (
          <>
            <XCircle className="h-16 w-16 text-destructive mx-auto" aria-hidden="true" />
            <h2 className="text-xl font-bold text-destructive">{t('orderFailed')}</h2>
          </>
        )}
        <p className="text-content-muted text-sm">{codResult.message}</p>
        <p className="text-xs text-content-subtle">Mã đơn: {codResult.reference}</p>
        <Button onClick={onNewOrder}>{t('newOrder')}</Button>
      </div>
    )
  }

  const qr = result as QRResult
  const displayStatus = latestQrStatus || qr

  let StatusIcon: React.ReactNode = null
  switch (displayStatus.status) {
  case 'pending': StatusIcon = <Clock className="h-16 w-16 text-warning-strong mx-auto animate-pulse" aria-hidden="true" />; break
  case 'success': StatusIcon = <CheckCircle2 className="h-16 w-16 text-success mx-auto" aria-hidden="true" />; break
  case 'expired': StatusIcon = <XCircle className="h-16 w-16 text-destructive mx-auto" aria-hidden="true" />; break
  case 'error': StatusIcon = <XCircle className="h-16 w-16 text-destructive mx-auto" aria-hidden="true" />; break
  }

  const statusTitle = {
    pending: t('qrPending'),
    success: t('qrSuccess'),
    expired: t('qrExpired'),
    error: t('qrError'),
  }[displayStatus.status]

  return (
    <div className="text-center space-y-4">
      {StatusIcon}
      <h2 className="text-xl font-bold text-content-strong">{statusTitle}</h2>

      <div className="bg-surface-subtle rounded-lg border border-border p-4 text-left space-y-2 text-sm">
        <p className="font-semibold">{t('transferInfo')}</p>
        <pre className="text-xs text-content-muted whitespace-pre-wrap bg-surface rounded p-3">{displayStatus.payload}</pre>
        <div className="flex items-center gap-2">
          <span className="text-content-muted">{t('referenceLabel')}</span>
          <code className="text-xs bg-surface px-2 py-0.5 rounded">{displayStatus.transferReference}</code>
          <Button
            variant="ghost"
            size="icon"
            className="h-auto w-auto text-primary-green hover:text-primary-green-strong"
            onClick={() => navigator.clipboard?.writeText(displayStatus.transferReference)}
            aria-label={t('copyReference')}
          >
            <Copy className="h-3.5 w-3.5" />
          </Button>
        </div>
        {displayStatus.expiresAt && (
          <p className="text-xs text-content-muted">
            Hết hạn: {new Date(displayStatus.expiresAt).toLocaleTimeString('vi-VN')}
          </p>
        )}
      </div>

      {displayStatus.status === 'pending' && (
        <Button variant="outline" onClick={() => onPollQR(qr.reference)}>
          {t('checkStatus')}
        </Button>
      )}

      <Button variant="link" className="mx-auto" onClick={onNewOrder}>
        {t('newOrder')}
      </Button>
    </div>
  )
}
