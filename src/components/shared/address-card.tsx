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
      className={`flex items-start gap-4 rounded-xl border p-4 transition-all duration-300 shadow-2xs hover:shadow-xs ${
        isCompact ? 'bg-surface-subtle/50 border-border/80' : 'bg-surface'
      } ${
        selected ? 'border-primary-green bg-primary-green-soft/10 ring-1 ring-primary-green/30' : 'border-border hover:border-primary-green/30'
      } ${onSelect ? 'cursor-pointer' : ''}`}
      onClick={onSelect}
    >
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-content-strong flex items-center gap-1.5">
          <MapPin className="h-4 w-4 text-primary-green shrink-0" />
          <span>{address.fullName}</span>
          <span className="text-content-muted font-normal">|</span>
          <span className="text-content-muted font-normal">{address.phone}</span>
        </p>
        <p className="text-xs text-content-muted mt-1.5 leading-normal">
          {formatAddressLine(address)}
        </p>
        {!isCompact && address.note && (
          <p className="text-xs text-content-subtle mt-1.5 bg-surface-subtle px-2.5 py-1 rounded border border-border/60 w-fit">{t('notePrefix')} {address.note}</p>
        )}
        {selected && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary-green-strong mt-2 px-2 py-0.5 rounded-full bg-primary-green-soft border border-primary-green-border/25">
            <CheckCircle2 className="h-3.5 w-3.5" /> {t('selectedBadge')}
          </span>
        )}
      </div>
      {onEdit && (
        <div className="shrink-0 ml-2" onClick={(e) => e.stopPropagation()}>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-content-subtle hover:text-content hover:bg-surface-muted rounded-lg" onClick={onEdit} aria-label={t('editLabel')}>
            <Pencil className="h-3.5 w-3.5" />
          </Button>
        </div>
      )}
    </div>
  )
}
