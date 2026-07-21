import { Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface QuantityStepperProps {
  value: number
  min: number
  max: number
  step: number
  onChange: (quantity: number) => void
  size?: 'sm' | 'md'
  disabled?: boolean
  ariaDecrementLabel: string
  ariaIncrementLabel: string
}

export function QuantityStepper({
  value,
  min,
  max,
  step,
  onChange,
  size = 'md',
  disabled,
  ariaDecrementLabel,
  ariaIncrementLabel,
}: QuantityStepperProps) {
  const isSm = size === 'sm'

  return (
    <div className="flex items-center gap-1">
      <Button
        variant="outline"
        size="icon"
        className={isSm ? 'h-8 w-8' : 'h-10 w-10'}
        onClick={() => onChange(Math.max(min, value - step))}
        disabled={disabled || value <= min}
        aria-label={ariaDecrementLabel}
      >
        <Minus className={isSm ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
      </Button>

      <span className={`inline-flex items-center justify-center text-sm font-medium tabular-nums ${isSm ? 'h-8 w-10' : 'h-10 w-16'}`}>
        {value}
      </span>

      <Button
        variant="outline"
        size="icon"
        className={isSm ? 'h-8 w-8' : 'h-10 w-10'}
        onClick={() => onChange(Math.min(max, value + step))}
        disabled={disabled || value >= max}
        aria-label={ariaIncrementLabel}
      >
        <Plus className={isSm ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
      </Button>
    </div>
  )
}
