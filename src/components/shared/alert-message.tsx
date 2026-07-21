import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react'

interface AlertMessageProps {
  variant: 'warning' | 'error' | 'success' | 'info'
  children: React.ReactNode
  className?: string
}

const variants = {
  warning: {
    border: 'border-warning-border',
    bg: 'bg-warning-soft',
    text: 'text-warning-strong',
    Icon: AlertTriangle,
  },
  error: {
    border: 'border-destructive',
    bg: 'bg-destructive-soft',
    text: 'text-destructive',
    Icon: XCircle,
  },
  success: {
    border: 'border-success-border',
    bg: 'bg-success-soft',
    text: 'text-success-strong',
    Icon: CheckCircle2,
  },
  info: {
    border: 'border-info-border',
    bg: 'bg-info-soft',
    text: 'text-info-strong',
    Icon: Info,
  },
}

export function AlertMessage({ variant, children, className = '' }: AlertMessageProps) {
  const { border, bg, text, Icon } = variants[variant]

  return (
    <div className={`flex items-start gap-2 rounded border p-3 ${border} ${bg} ${text} ${className}`}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <span className="text-xs font-medium">{children}</span>
    </div>
  )
}
