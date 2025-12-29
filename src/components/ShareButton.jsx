import { useState } from 'react'
import { Share2, Check, Copy } from 'lucide-react'

function ShareButton({ url, projectATitle, projectBTitle }) {
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setError(false)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      setError(true)
      setTimeout(() => setError(false), 2000)
    }
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Crossover Event',
          text: `Check out the shared cast & crew between ${projectATitle} and ${projectBTitle}!`,
          url: url,
        })
      } catch (err) {
        if (err.name !== 'AbortError') {
          handleCopy()
        }
      }
    } else {
      handleCopy()
    }
  }

  return (
    <div className="flex gap-2">
      <button
        onClick={handleShare}
        className="flex items-center gap-2 px-4 py-2 rounded text-sm font-display uppercase tracking-wider transition-all hover:scale-105"
        style={{
          background: 'linear-gradient(135deg, #d4af37 0%, #f59e0b 100%)',
          color: '#1a1410',
          boxShadow: '0 4px 12px rgba(212, 175, 55, 0.25)',
        }}
      >
        <Share2 size={16} />
        Share
      </button>

      <button
        onClick={handleCopy}
        className="flex items-center gap-2 px-4 py-2 rounded text-sm font-display uppercase tracking-wider transition-all hover:scale-[1.02]"
        style={{
          backgroundColor: 'transparent',
          border: '2px solid #8b6f47',
          color: '#d4af37',
        }}
      >
        {copied ? (
          <>
            <Check size={16} />
            Copied!
          </>
        ) : error ? (
          <>
            <Copy size={16} />
            Unable to copy
          </>
        ) : (
          <>
            <Copy size={16} />
            Copy Link
          </>
        )}
      </button>
    </div>
  )
}

export default ShareButton
