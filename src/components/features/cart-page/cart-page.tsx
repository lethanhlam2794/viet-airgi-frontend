'use client'

import { useSelector, useDispatch } from 'react-redux'
import { Trash2, ShoppingCart, ArrowRight, AlertTriangle, ShieldCheck, Truck, Award } from 'lucide-react'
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
      <div className="flex flex-col gap-4 mb-8">
        <BackButton label="Trở lại" className="w-fit" />
        <h1 className="text-3xl font-extrabold text-content-strong tracking-tight flex items-center gap-3">
          {t('title')}
          {items.length > 0 && (
            <span className="text-sm font-semibold px-2.5 py-0.5 rounded-full bg-primary-green-soft text-primary-green-strong border border-primary-green-border/30">
              {items.length}
            </span>
          )}
        </h1>
      </div>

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
            <div className="flex items-center justify-between gap-4 p-4 rounded-xl border border-border bg-surface shadow-xs transition-all duration-300">
              <button
                type="button"
                className="inline-flex items-center gap-3 text-sm font-semibold text-content hover:text-primary-green-strong transition-colors cursor-pointer group"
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
                  className="rounded-md border-content-subtle data-[state=checked]:border-primary-green data-[state=checked]:bg-primary-green transition-all duration-200 cursor-pointer group-hover:scale-105"
                />
                <span className="select-none">{t('selectAll', { count: items.length })}</span>
              </button>
              {selectedIds.length > 0 && (
                <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-primary-green-soft text-primary-green-strong border border-primary-green-border/20 shadow-xs">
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
                    className={`flex gap-4 rounded-xl border p-4 md:p-5 bg-surface transition-all duration-300 relative group ${
                      item.status !== 'available'
                        ? 'border-warning bg-surface-subtle/50 opacity-90'
                        : isSelected
                        ? 'border-primary-green shadow-xs'
                        : 'border-border hover:shadow-md hover:border-primary-green/30'
                    }`}
                  >
                    <div className="flex items-start pt-0.5">
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() =>
                          dispatch(toggleItemSelected({ productId: item.productId, variantId: item.variantId }))
                        }
                        className="rounded-md border-content-subtle data-[state=checked]:border-primary-green data-[state=checked]:bg-primary-green transition-all"
                        aria-label={t('chooseProduct', { title: item.title })}
                      />
                    </div>

                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-surface-subtle/70 border border-border shadow-2xs group-hover:border-primary-green/20 transition-all duration-300">
                      {item.image && item.status !== 'missing' ? (
                        <Image
                          src={item.image}
                          alt={item.title}
                          fill
                          sizes="96px"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-content-subtle">
                          <ShoppingCart className="h-8 w-8" />
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div>
                        <h3 className="font-bold text-content-strong text-sm md:text-base line-clamp-2 leading-snug group-hover:text-primary-green transition-colors">
                          {item.title}
                        </h3>
                        {item.status !== 'available' && (
                          <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-warning-strong bg-amber-50 dark:bg-amber-950/20 px-2.5 py-1 rounded-md border border-amber-200/50 w-fit">
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                            <span>
                              {statusLabels[item.status]}
                              {item.status === 'quantity_adjusted' && item.adjustedQuantity && (
                                <span className="font-normal opacity-85">
                                  &nbsp;({item.adjustedQuantity} → {item.quantity})
                                </span>
                              )}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-end justify-between mt-3">
                        <div className="text-base md:text-lg font-extrabold text-secondary-gold tracking-tight">
                          {item.formattedPrice || '—'}
                        </div>

                        {item.status !== 'missing' && item.status !== 'inactive' && (
                          <div className="flex items-center gap-1.5">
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
                              className="h-8 w-8 ml-2 text-content-subtle hover:text-destructive hover:bg-destructive-soft hover:scale-105 transition-all duration-200 rounded-lg"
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
            <div className="rounded-2xl border border-border/80 bg-surface/90 backdrop-blur-md p-6 shadow-md transition-all duration-300 hover:shadow-lg">
              <h2 className="text-lg font-extrabold text-content-strong mb-5 tracking-tight border-b border-border/60 pb-3">
                {t('summaryTitle')}
              </h2>

              <div className="flex items-center justify-between text-sm mb-3">
                <span className="text-content-muted">{t('selectedLabel')}</span>
                <span className="font-semibold text-content-strong tabular-nums">{selectedCount} sản phẩm</span>
              </div>

              <div className="border-t border-dashed border-border/80 pt-3.5 mb-5 flex items-center justify-between">
                <span className="text-content-strong font-bold text-base">{t('subtotal')}</span>
                <span className="text-2xl font-black text-secondary-gold tracking-tight tabular-nums">
                  {vm.formattedSubtotal}
                </span>
              </div>

              {vm.hasErrors && (
                <AlertMessage variant="warning" className="mb-4">
                  {t('needReview')}
                </AlertMessage>
              )}

              {selectedIds.length === 0 || vm.hasErrors ? (
                <span
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-surface-disabled/70 border border-border px-4 py-3 text-sm font-bold uppercase tracking-wider text-content-muted opacity-50 cursor-not-allowed min-h-[46px]"
                >
                  {t('checkout', { count: selectedIds.length })}
                  <ArrowRight className="h-4 w-4" />
                </span>
              ) : (
                <Link
                  href="/checkout"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary-green to-primary-green-strong py-3 text-sm font-bold uppercase tracking-wider text-white shadow-md hover:shadow-lg hover:brightness-105 active:scale-98 transition-all duration-200 min-h-[46px] group/btn"
                  aria-label={t('checkoutAriaLabel')}
                >
                  {t('checkout', { count: selectedIds.length })}
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-1" />
                </Link>
              )}

              <Button
                variant="link"
                className="w-full mt-3 text-content-muted hover:text-destructive min-h-[44px] text-xs font-medium hover:no-underline transition-colors"
                onClick={() => dispatch(cartCleared())}
              >
                {t('clearAll')}
              </Button>

              <div className="mt-6 pt-5 border-t border-border/50 space-y-3">
                <div className="flex items-center gap-3 text-xs text-content-muted">
                  <ShieldCheck className="h-4 w-4 text-primary-green shrink-0" />
                  <span>Thanh toán an toàn & bảo mật 100%</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-content-muted">
                  <Truck className="h-4 w-4 text-primary-green shrink-0" />
                  <span>Giao hàng nhanh toàn quốc</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-content-muted">
                  <Award className="h-4 w-4 text-primary-green shrink-0" />
                  <span>Nông sản VietGAP chất lượng cao</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
