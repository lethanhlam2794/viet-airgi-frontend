import type { CheckoutAdapter, CheckoutRequest, CheckoutResult, QRResult } from './checkout-types'
import { createId } from '@/lib/id-generator'

function createDemoReference(): string {
  return createId('DEMO', 6).toUpperCase()
}

class MockCheckoutAdapter implements CheckoutAdapter {
  private qrStore = new Map<string, { status: 'pending' | 'success' | 'expired' | 'error'; createdAt: number }>()

  async createOrder(request: CheckoutRequest): Promise<CheckoutResult> {
    await new Promise((r) => setTimeout(r, 800))

    if (request.paymentMethod === 'cod') {
      return {
        type: 'cod',
        reference: createDemoReference(),
        status: 'accepted',
        message: '[DEMO] Đơn hàng đã được ghi nhận. Bạn sẽ thanh toán khi nhận hàng.',
      }
    }

    const reference = createDemoReference()
    this.qrStore.set(reference, { status: 'pending', createdAt: Date.now() })

    return {
      type: 'qr',
      reference,
      status: 'pending',
      imageUrl: '',
      payload: `[DEMO] Chuyển khoản tới tài khoản demo\nSố tiền: Vui lòng tham khảo tổng đơn\nNội dung: ${reference}`,
      transferReference: reference,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    }
  }

  async checkQRStatus(reference: string): Promise<QRResult> {
    await new Promise((r) => setTimeout(r, 500))

    const stored = this.qrStore.get(reference)
    if (!stored) {
      return {
        type: 'qr',
        reference,
        status: 'error',
        imageUrl: '',
        payload: '',
        transferReference: reference,
        expiresAt: new Date().toISOString(),
      }
    }

    if (stored.status === 'pending' && Date.now() - stored.createdAt > 30000) {
      stored.status = 'expired'
    }

    if (stored.status === 'pending') {
      stored.status = Math.random() > 0.5 ? 'success' : 'pending'
    }

    return {
      type: 'qr',
      reference,
      status: stored.status,
      imageUrl: '',
      payload: `[DEMO] Chuyển khoản tới tài khoản demo\nSố tiền: Vui lòng tham khảo tổng đơn\nNội dung: ${reference}`,
      transferReference: reference,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    }
  }
}

let adapter: CheckoutAdapter = new MockCheckoutAdapter()

export function getCheckoutAdapter(): CheckoutAdapter {
  return adapter
}

export function setCheckoutAdapter(next: CheckoutAdapter): void {
  adapter = next
}
