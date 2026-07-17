import { type ReactNode } from 'react'

interface AuthShellProps {
  title: string
  subtitle?: string
  children: ReactNode
}

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div className="flex min-h-[calc(100vh-72px)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-foreground text-2xl font-bold">{title}</h1>
          {subtitle && <p className="text-subdued-text mt-2 text-sm">{subtitle}</p>}
        </div>
        {children}
      </div>
    </div>
  )
}
