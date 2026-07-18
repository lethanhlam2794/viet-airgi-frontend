import { type ReactNode } from 'react'

interface AuthShellProps {
  title: string
  subtitle?: string
  children: ReactNode
}

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div className="bg-surface border-border w-full rounded-2xl border p-6 shadow-md sm:p-8 space-y-6 animate-in fade-in zoom-in-95 duration-200">
      <div className="text-center md:text-left space-y-1">
        <h1 className="text-foreground text-2xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="text-subdued-text text-sm leading-relaxed">{subtitle}</p>}
      </div>
      {children}
    </div>
  )
}
