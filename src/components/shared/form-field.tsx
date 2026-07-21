import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

interface FormFieldProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  placeholder?: string
  required?: boolean
  type?: 'text' | 'textarea'
  rows?: number
}

export function FormField({
  id,
  label,
  value,
  onChange,
  error,
  placeholder,
  required,
  type = 'text',
  rows = 2,
}: FormFieldProps) {
  const labelText = required ? `${label} *` : label

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{labelText}</Label>
      {type === 'textarea' ? (
        <Textarea
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
        />
      ) : (
        <Input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      )}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
