import type { SavedAddress } from '@/components/features/checkout-page/data/address-store'
import { formatAddressLine } from '@/lib/address-utils'
import { MapPin, CheckCircle2, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTranslations } from 'next-intl'

interface AddressCardProps {
  address: SavedAddress
  selected?: boolean
  onEdit?: () => void
  onSelect?: () => void
  variant?: 'full' | 'compact'
}

export function AddressCard({ address, selected, onEdit, onSelect, variant = 'full' }: AddressCardProps) {
  const t = useTranslations('address')
  const isCompact = variant === 'compact'

  return (
    <div
      className={`flex items-start gap-3 rounded-lg border p-3 ${
        isCompact ? 'border-border bg-surface' : ''
      } ${
        selected ? 'border-primary-green bg-primary-green-soft/30' : 'border-border'
      } ${onSelect ? 'cursor-pointer transition-colors hover:border-primary-green' : ''}`}
      onClick={onSelect}
    >
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-content-strong flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-primary-green shrink-0" />
          {address.fullName} - {address.phone}
        </p>
        <p className="text-xs text-content-muted mt-0.5">
          {formatAddressLine(address)}
        </p>
        {!isCompact && address.note && (
          <p className="text-xs text-content-subtle mt-0.5">{t('notePrefix')} {address.note}</p>
        )}
        {selected && (
          <span className="inline-flex items-center gap-1 text-xs text-primary-green-strong mt-1">
            <CheckCircle2 className="h-3 w-3" /> {t('selectedBadge')}
          </span>
        )}
      </div>
      {onEdit && (
        <div className="shrink-0" onClick={(e) => e.stopPropagation()}>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onEdit} aria-label={t('editLabel')}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
        </div>
      )}
    </div>
  )
}
