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
    <div className="flex gap-3">
      <button
        onClick={handleShare}
        className="btn-primary flex items-center gap-2 text-sm py-3 px-5"
      >
        <Share2 size={16} />
        Share
      </button>

      <button
        onClick={handleCopy}
        className="btn-secondary flex items-center gap-2 text-sm"
      >
        {copied ? (
          <>
            <Check size={16} style={{ color: 'var(--gold-brilliant)' }} />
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
