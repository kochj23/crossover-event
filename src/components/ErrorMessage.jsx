import { AlertTriangle, XCircle, Info, X } from 'lucide-react'

function ErrorMessage({ message, onRetry, onDismiss, type = 'error' }) {
  const icons = {
    error: XCircle,
    warning: AlertTriangle,
    info: Info,
  }

  const Icon = icons[type]

  return (
    <div
      className="relative p-5 rounded"
      style={{
        background: 'linear-gradient(145deg, var(--noir-charcoal), var(--noir-slate))',
        border: '1px solid var(--crimson-velvet)',
      }}
    >
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="absolute top-3 right-3 p-1 rounded transition-colors hover:bg-white/10"
          style={{ color: 'var(--silver-muted)' }}
          aria-label="Dismiss"
        >
          <X size={16} />
        </button>
      )}

      <div className="flex items-start gap-4">
        <Icon
          size={22}
          style={{ color: 'var(--gold-muted)', flexShrink: 0, marginTop: '2px' }}
        />
        <div className="flex-1">
          <p className="font-display" style={{ color: 'var(--silver-bright)' }}>{message}</p>

          {onRetry && (
            <button
              onClick={onRetry}
              className="btn-primary mt-4 text-sm py-2 px-4"
            >
              Try Again
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default ErrorMessage
