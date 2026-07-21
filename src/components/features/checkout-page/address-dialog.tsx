'use client'

import { useState, useEffect } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useTranslations } from 'next-intl'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { FormField } from '@/components/shared/form-field'
import { AddressCard } from '@/components/shared/address-card'
import { createId } from '@/lib/id-generator'
import { checkoutSchema } from '@/validationSchema/checkout-schema'
import type { SavedAddress } from './data/address-store'
import { loadAddresses, saveAddresses } from './data/address-store'

const addressFormSchema = checkoutSchema.pick({
  fullName: true,
  phone: true,
  province: true,
  district: true,
  ward: true,
  address: true,
  note: true,
})

interface AddressDialogProps {
  selectedId: string | null
  onSelect: (address: SavedAddress) => void
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function AddressDialog({ selectedId, onSelect, open, onOpenChange }: AddressDialogProps) {
  const t = useTranslations('address')
  const [addresses, setAddresses] = useState<SavedAddress[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<Omit<SavedAddress, 'id' | 'isDefault'>>({
    fullName: '',
    phone: '',
    province: '',
    district: '',
    ward: '',
    address: '',
    note: '',
  })
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    setAddresses(loadAddresses())
  }, [open])

  const handleSave = () => {
    const result = addressFormSchema.safeParse(form)
    if (!result.success) {
      const fieldErrors: Record<string, string> = {}
      for (const issue of result.error.issues) {
        const field = issue.path[0] as string
        if (!fieldErrors[field]) {
          switch (field) {
            case 'fullName': fieldErrors[field] = t('validationFullName'); break
            case 'phone': fieldErrors[field] = t('validationPhone'); break
            case 'province': fieldErrors[field] = t('validationProvince'); break
            case 'district': fieldErrors[field] = t('validationDistrict'); break
            case 'ward': fieldErrors[field] = t('validationWard'); break
            case 'address': fieldErrors[field] = t('validationAddress'); break
            default: fieldErrors[field] = issue.message
          }
        }
      }
      setFormErrors(fieldErrors)
      return
    }

    const updated = [...addresses]
    if (editingId && editingId !== 'new') {
      const index = updated.findIndex((a) => a.id === editingId)
      if (index !== -1) {
        updated[index] = { ...updated[index], ...form }
      }
    } else {
      updated.push({
        ...form,
        id: createId('addr'),
        isDefault: updated.length === 0,
      })
    }

    saveAddresses(updated)
    setAddresses(updated)
    setEditingId(null)
    setForm({
      fullName: '',
      phone: '',
      province: '',
      district: '',
      ward: '',
      address: '',
      note: '',
    })
    setFormErrors({})
  }

  const handleEdit = (addr: SavedAddress) => {
    setEditingId(addr.id)
    setForm({ fullName: addr.fullName, phone: addr.phone, province: addr.province, district: addr.district, ward: addr.ward, address: addr.address, note: addr.note || '' })
    setFormErrors({})
  }

  const handleDelete = (id: string) => {
    const updated = addresses.filter((a) => a.id !== id)
    saveAddresses(updated)
    setAddresses(updated)
    if (selectedId === id && updated.length > 0) {
      onSelect(updated[0])
    }
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setForm({
      fullName: '',
      phone: '',
      province: '',
      district: '',
      ward: '',
      address: '',
      note: '',
    })
    setFormErrors({})
  }

  const handleSelect = (addr: SavedAddress) => {
    onSelect(addr)
    onOpenChange(false)
  }

  const showForm = editingId !== null || (addresses.length === 0 && editingId === null)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px] max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>{t('dialogTitle')}</DialogTitle>
        </DialogHeader>

        <ScrollArea className="flex-1 pr-2 -mr-2">
          <div className="space-y-3 py-2">
            {addresses.length === 0 && !showForm && (
              <p className="text-sm text-content-muted text-center py-4">
                {t('emptyText')}
              </p>
            )}

            {addresses.map((addr) => (
              <div key={addr.id} className="flex items-start gap-1">
                <div className="flex-1 min-w-0">
                  <AddressCard
                    address={addr}
                    variant="full"
                    selected={selectedId === addr.id}
                    onSelect={() => handleSelect(addr)}
                    onEdit={() => handleEdit(addr)}
                  />
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive shrink-0 mt-2" onClick={() => handleDelete(addr.id)} aria-label={t('deleteLabel')}>
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </ScrollArea>

        {showForm ? (
          <div className="space-y-3 border-t border-border pt-3 mt-2">
            <h4 className="text-sm font-semibold">{editingId && editingId !== 'new' ? t('editTitle') : t('newTitle')}</h4>
            <div className="grid grid-cols-2 gap-3">
              <FormField
                id="addr-fullname"
                label={t('fullName')}
                value={form.fullName}
                onChange={(value) => setForm({ ...form, fullName: value })}
                error={formErrors.fullName}
                required
              />
              <FormField
                id="addr-phone"
                label={t('phone')}
                value={form.phone}
                onChange={(value) => setForm({ ...form, phone: value })}
                error={formErrors.phone}
                required
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <FormField
                id="addr-province"
                label={t('province')}
                value={form.province}
                onChange={(value) => setForm({ ...form, province: value })}
                error={formErrors.province}
                required
              />
              <FormField
                id="addr-district"
                label={t('district')}
                value={form.district}
                onChange={(value) => setForm({ ...form, district: value })}
                error={formErrors.district}
                required
              />
              <FormField
                id="addr-ward"
                label={t('ward')}
                value={form.ward}
                onChange={(value) => setForm({ ...form, ward: value })}
                error={formErrors.ward}
                required
              />
            </div>
            <FormField
              id="addr-detail"
              label={t('detailAddress')}
              value={form.address}
              onChange={(value) => setForm({ ...form, address: value })}
              error={formErrors.address}
              required
            />
            <FormField
              id="addr-note"
              label={t('note')}
              value={form.note ?? ''}
              onChange={(value) => setForm({ ...form, note: value })}
              error={formErrors.note}
              placeholder={t('notePlaceholder')}
              type="textarea"
              rows={2}
            />
            <div className="flex gap-2 justify-end pt-1">
              <Button variant="outline" size="sm" onClick={handleCancelEdit}>{t('cancel')}</Button>
              <Button size="sm" onClick={handleSave}>{t('save')}</Button>
            </div>
          </div>
        ) : (
          <div className="border-t border-border pt-3 mt-2">
            <Button
              variant="outline"
              className="w-full"
              size="sm"
              onClick={() => setEditingId('new')}
            >
              <Plus className="h-4 w-4 mr-1" />
              {t('addNew')}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
