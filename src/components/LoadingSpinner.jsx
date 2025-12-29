function LoadingSpinner({ size = 'md', className = '' }) {
  const sizeClasses = {
    sm: 'w-6 h-6 border-2',
    md: 'w-12 h-12 border-[3px]',
    lg: 'w-16 h-16 border-4',
  }

  return (
    <div className={`flex justify-center items-center ${className}`}>
      <div
        className={`${sizeClasses[size]} rounded-full animate-spin-slow`}
        style={{
          borderColor: '#8b6f47',
          borderTopColor: '#d4af37',
          boxShadow: '0 0 12px rgba(212, 175, 55, 0.2)',
        }}
      />
    </div>
  )
}

export default LoadingSpinner
