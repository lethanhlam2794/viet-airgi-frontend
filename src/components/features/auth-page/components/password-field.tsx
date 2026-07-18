'use client'

import { useState, type InputHTMLAttributes } from 'react'
import { Eye, EyeOff } from 'lucide-react'

type PasswordFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  error?: string
}

export function PasswordField({ error, className = '', ...props }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)

  return (
    <div>
      <div className="relative">
        <input
          type={visible ? 'text' : 'password'}
          autoComplete="current-password"
          className={`border-border bg-surface text-foreground placeholder:text-subdued-text focus:border-primary-green-strong focus:ring-primary-green-strong w-full rounded-md border px-3 py-2 pr-10 text-sm outline-none focus:ring-1 ${error ? 'border-destructive' : ''} ${className}`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="text-subdued-text hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2"
          aria-label={visible ? 'Hide password' : 'Show password'}
          tabIndex={-1}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {error && (
        <p className="mt-1 text-xs text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
