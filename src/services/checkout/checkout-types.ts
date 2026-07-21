import type { CartItem } from '@/store/cart/cart-slice'

export type PaymentMethod = 'cod' | 'qr'

export type QRStatus = 'pending' | 'success' | 'expired' | 'error'

export type OrderStatus = 'accepted' | 'failed' | 'pending'

export interface CheckoutRequest {
  idempotencyKey: string
  items: CartItem[]
  shipping: {
    fullName: string
    phone: string
    province: string
    district: string
    ward: string
    address: string
    note?: string
  }
  paymentMethod: PaymentMethod
}

export interface CODResult {
  type: 'cod'
  reference: string
  status: 'accepted' | 'failed'
  message: string
}

export interface QRResult {
  type: 'qr'
  reference: string
  status: QRStatus
  imageUrl: string
  payload: string
  transferReference: string
  expiresAt: string
}

export type CheckoutResult = CODResult | QRResult

export interface CheckoutAdapter {
  createOrder(request: CheckoutRequest): Promise<CheckoutResult>
  checkQRStatus(reference: string): Promise<QRResult>
}
