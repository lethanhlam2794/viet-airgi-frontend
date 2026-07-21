import { cn } from '@/utils/cn'

interface EmptyStateProps {
  icon?: React.ReactNode
  title?: string
  description: string
  action?: React.ReactNode
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {icon}
      {title && <p className="text-lg font-semibold text-content-strong mb-2">{title}</p>}
      <p className="text-content-muted text-sm mb-6">{description}</p>
      {action}
    </div>
  )
}
