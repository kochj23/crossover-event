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
      className="relative p-4 rounded"
      style={{
        backgroundColor: 'rgba(168, 82, 48, 0.1)',
        border: '1px solid #a85230',
      }}
    >
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="absolute top-2 right-2 p-1 rounded transition-colors hover:bg-white/10"
          style={{ color: '#fef3c7' }}
          aria-label="Dismiss"
        >
          <X size={16} />
        </button>
      )}

      <div className="flex items-start gap-3">
        <Icon
          size={20}
          style={{ color: '#d4af37', flexShrink: 0, marginTop: '2px' }}
        />
        <div className="flex-1">
          <p style={{ color: '#fef3c7' }}>{message}</p>

          {onRetry && (
            <button
              onClick={onRetry}
              className="mt-3 px-4 py-2 rounded text-sm font-display uppercase tracking-wider transition-all hover:scale-105"
              style={{
                background: 'linear-gradient(135deg, #d4af37 0%, #f59e0b 100%)',
                color: '#1a1410',
              }}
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
