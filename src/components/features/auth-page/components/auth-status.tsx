interface AuthStatusProps {
  kind: 'idle' | 'loading' | 'success' | 'error'
  message?: string
}

export function AuthStatus({ kind, message }: AuthStatusProps) {
  if (kind === 'idle') return null

  if (kind === 'loading') {
    return (
      <div
        className="bg-muted text-subdued-text rounded-md px-4 py-3 text-center text-sm"
        role="status"
        aria-live="polite"
      >
        Processing...
      </div>
    )
  }

  if (kind === 'success' && message) {
    return (
      <div
        className="rounded-md bg-green-50 px-4 py-3 text-center text-sm text-green-700"
        role="status"
        aria-live="polite"
      >
        {message}
      </div>
    )
  }

  if (kind === 'error' && message) {
    return (
      <div
        className="rounded-md bg-red-50 px-4 py-3 text-center text-sm text-red-700"
        role="alert"
        aria-live="assertive"
      >
        {message}
      </div>
    )
  }

  return null
}
