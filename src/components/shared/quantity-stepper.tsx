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
    <div className={`inline-flex items-center rounded-lg border border-border bg-surface-subtle/50 shadow-2xs overflow-hidden transition-all duration-200 ${isSm ? 'h-8' : 'h-10'}`}>
      <Button
        variant="ghost"
        size="icon"
        className={`h-full rounded-none border-none hover:bg-surface-muted transition-colors disabled:opacity-30 disabled:hover:bg-transparent ${isSm ? 'w-8' : 'w-10'}`}
        onClick={() => onChange(Math.max(min, value - step))}
        disabled={disabled || value <= min}
        aria-label={ariaDecrementLabel}
      >
        <Minus className={isSm ? 'h-3 w-3 text-content' : 'h-3.5 w-3.5 text-content'} />
      </Button>

      <span className={`inline-flex items-center justify-center text-sm font-semibold text-content-strong tabular-nums select-none ${isSm ? 'w-8' : 'w-12'}`}>
        {value}
      </span>

      <Button
        variant="ghost"
        size="icon"
        className={`h-full rounded-none border-none hover:bg-surface-muted transition-colors disabled:opacity-30 disabled:hover:bg-transparent ${isSm ? 'w-8' : 'w-10'}`}
        onClick={() => onChange(Math.min(max, value + step))}
        disabled={disabled || value >= max}
        aria-label={ariaIncrementLabel}
      >
        <Plus className={isSm ? 'h-3 w-3 text-content' : 'h-3.5 w-3.5 text-content'} />
      </Button>
    </div>
  )
}
