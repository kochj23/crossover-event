function LoadingSpinner({ size = 'md', className = '' }) {
  const sizeClasses = {
    sm: 'w-5 h-5 border-2',
    md: 'w-10 h-10 border-2',
    lg: 'w-14 h-14 border-3',
  }

  return (
    <div className={`flex justify-center items-center ${className}`}>
      <div
        className={`${sizeClasses[size]} rounded-full animate-spin`}
        style={{
          borderColor: 'var(--noir-shadow)',
          borderTopColor: 'var(--gold-brilliant)',
          boxShadow: '0 0 16px rgba(232, 200, 114, 0.2)',
        }}
      />
    </div>
  )
}

export default LoadingSpinner
