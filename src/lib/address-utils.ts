import type { SavedAddress } from '@/components/features/checkout-page/data/address-store'

export function formatAddressLine(addr: SavedAddress): string {
  return [addr.address, addr.ward, addr.district, addr.province].filter(Boolean).join(', ')
}
