'use client'

import { useSelector, useDispatch } from 'react-redux'
import { Trash2, ShoppingCart, ArrowRight } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { BackButton } from '@/components/shared/back-button'
import { QuantityStepper } from '@/components/shared/quantity-stepper'
import { EmptyState } from '@/components/shared/empty-state'
import { AlertMessage } from '@/components/shared/alert-message'
import { selectCartItems, selectCartSelectedIds, selectSelectedItemCount } from '@/store/cart/cart-selectors'
import { itemRemoved, itemQuantityUpdated, cartCleared, toggleItemSelected, selectAllItems, deselectAllItems, cartItemKey } from '@/store/cart/cart-slice'
import { resolveCartViewModel } from './data/cart-data'
import type { CartItemStatus } from './data/cart-data'
import Image from 'next/image'

export function CartPage() {
  const t = useTranslations('cart')
  const items = useSelector(selectCartItems)
  const selectedIds = useSelector(selectCartSelectedIds)
  const selectedCount = useSelector(selectSelectedItemCount)
  const dispatch = useDispatch()

  const vm = resolveCartViewModel(items)
  const allSelected = items.length > 0 && selectedIds.length === items.length
  const someSelected = selectedIds.length > 0 && !allSelected
  const hasSelectable = items.some((item) => {
    const key = cartItemKey(item.productId, item.variantId)
    const resolved = vm.items.find((v) => cartItemKey(v.productId, v.variantId) === key)
    return resolved?.status === 'available' || resolved?.status === 'quantity_adjusted'
  })

  const statusLabels: Record<CartItemStatus, string> = {
    available: '',
    missing: t('statusMissing'),
    inactive: t('statusInactive'),
    out_of_stock: t('statusOutOfStock'),
    quantity_adjusted: t('statusQuantityAdjusted'),
  }

  return (
    <div className="storefront-container py-6 md:py-10">
      <BackButton label="Trở lại" className="mb-4" />

      <h1 className="text-2xl font-bold text-content-strong mb-6">
        {t('title')}
      </h1>

      {vm.isEmpty ? (
        <EmptyState
          icon={<ShoppingCart className="h-16 w-16 text-content-subtle mb-4" aria-hidden="true" />}
          title={t('emptyTitle')}
          description={t('emptyDescription')}
          action={
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-md bg-primary-green px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-green-strong transition-colors"
            >
              {t('viewProducts')}
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 lg:gap-10">
          <div className="space-y-4">
            <div className="flex items-center gap-3 pb-2 border-b border-border">
              <button
                type="button"
                className="inline-flex items-center gap-2 text-sm text-content-subtle hover:text-content"
                onClick={() => {
                  if (allSelected) {
                    dispatch(deselectAllItems())
                  } else {
                    dispatch(selectAllItems())
                  }
                }}
              >
                <Checkbox
                  checked={allSelected}
                  data-state={someSelected ? 'indeterminate' : undefined}
                  className="rounded"
                />
                {t('selectAll', { count: items.length })}
              </button>
              {selectedIds.length > 0 && (
                <span className="text-xs text-content-muted">
                  {t('selectedCount', { count: selectedIds.length })}
                </span>
              )}
            </div>

            <div aria-label={t('productListLabel')} role="region" aria-live="polite" className="space-y-4">
              {vm.items.map((item) => {
                const key = cartItemKey(item.productId, item.variantId)
                const isSelected = selectedIds.includes(key)
                return (
                  <div
                    key={key}
                    className={`flex gap-3 rounded-lg border p-4 ${
                      item.status !== 'available' ? 'border-warning-strong bg-surface-subtle' : 'border-border'
                    }`}
                  >
                    <div className="flex items-start pt-0.5">
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() =>
                          dispatch(toggleItemSelected({ productId: item.productId, variantId: item.variantId }))
                        }
                        className="rounded"
                        aria-label={t('chooseProduct', { title: item.title })}
                      />
                    </div>

                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-md bg-surface-subtle">
                      {item.image && item.status !== 'missing' ? (
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          sizes="96px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-content-subtle">
                          <ShoppingCart className="h-8 w-8" />
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div>
                        <h3 className="font-semibold text-content-strong text-sm line-clamp-2">
                          {item.title}
                        </h3>
                        {item.status !== 'available' && (
                          <AlertMessage variant="warning" className="mt-1">
                            {statusLabels[item.status]}
                            {item.status === 'quantity_adjusted' && item.adjustedQuantity && (
                              <span>
                                &nbsp;({item.adjustedQuantity} → {item.quantity})
                              </span>
                            )}
                          </AlertMessage>
                        )}
                      </div>

                      <div className="flex items-end justify-between mt-2">
                        <div className="text-sm font-semibold text-secondary-gold">
                          {item.formattedPrice || '—'}
                        </div>

                        {item.status !== 'missing' && item.status !== 'inactive' && (
                          <div className="flex items-center gap-1">
                            <QuantityStepper
                              value={item.quantity}
                              min={item.purchase.minQuantity}
                              max={Math.min(item.purchase.maxQuantity, item.availableStock)}
                              step={item.purchase.step}
                              size="sm"
                              onChange={(quantity) =>
                                dispatch(
                                  itemQuantityUpdated({
                                    productId: item.productId,
                                    variantId: item.variantId,
                                    quantity,
                                  }),
                                )
                              }
                              ariaDecrementLabel={t('decreaseQuantity')}
                              ariaIncrementLabel={t('increaseQuantity')}
                            />

                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 ml-2 hover:text-destructive"
                              onClick={() =>
                                dispatch(
                                  itemRemoved({
                                    productId: item.productId,
                                    variantId: item.variantId,
                                  }),
                                )
                              }
                              aria-label={t('removeProduct')}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="lg:sticky lg:top-24 space-y-4 h-fit">
            <div className="rounded-lg border border-border bg-surface p-5">
              <h2 className="text-sm font-semibold text-content-strong mb-4">
                {t('summaryTitle')}
              </h2>

              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-content-muted">{t('selectedLabel')}</span>
                <span className="font-medium tabular-nums">{selectedCount} sản phẩm</span>
              </div>

              <div className="flex items-center justify-between text-sm mb-4 pt-2 border-t border-border">
                <span className="text-content-strong font-semibold">{t('subtotal')}</span>
                <span className="text-lg font-bold text-secondary-gold tabular-nums">
                  {vm.formattedSubtotal}
                </span>
              </div>

              {vm.hasErrors && (
                <AlertMessage variant="warning" className="mb-3">
                  {t('needReview')}
                </AlertMessage>
              )}

              {selectedIds.length === 0 || vm.hasErrors ? (
                <span
                  className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-primary-green px-4 py-2.5 text-sm font-semibold text-white opacity-50 cursor-not-allowed transition-colors min-h-[44px]"
                >
                  {t('checkout', { count: selectedIds.length })}
                  <ArrowRight className="h-4 w-4" />
                </span>
              ) : (
                <Link
                  href="/checkout"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-primary-green px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-green-strong transition-colors min-h-[44px]"
                  aria-label={t('checkoutAriaLabel')}
                >
                  {t('checkout', { count: selectedIds.length })}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}

              <Button
                variant="link"
                className="w-full mt-2 text-content-muted hover:text-destructive min-h-[44px]"
                onClick={() => dispatch(cartCleared())}
              >
                {t('clearAll')}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
