import { loadJSON, saveJSON } from '@/lib/storage'
import { createId } from '@/lib/id-generator'

export interface SavedAddress {
  id: string
  fullName: string
  phone: string
  province: string
  district: string
  ward: string
  address: string
  note?: string
  isDefault: boolean
}

const STORAGE_KEY = 'vietagri-addresses-v1'

export function loadAddresses(): SavedAddress[] {
  const data = loadJSON<unknown>(STORAGE_KEY, [])
  if (!Array.isArray(data)) return []
  return data.filter((a): a is SavedAddress =>
    typeof a === 'object' && a !== null &&
    typeof (a as SavedAddress).id === 'string' &&
    typeof (a as SavedAddress).fullName === 'string'
  )
}

export function saveAddresses(addresses: SavedAddress[]): void {
  saveJSON(STORAGE_KEY, addresses)
}

export function createAddressId(): string {
  return createId('addr')
}
