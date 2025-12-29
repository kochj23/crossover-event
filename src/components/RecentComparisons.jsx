import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronRight, Users, Film, Tv } from 'lucide-react'
import { getRecentComparisons, formatRelativeTime } from '../services/recentComparisons'
import { getPosterUrl } from '../services/cloudFunctions'
import LoadingSpinner from './LoadingSpinner'

function RecentComparisons() {
  const navigate = useNavigate()
  const [comparisons, setComparisons] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function fetchRecentComparisons() {
      try {
        setIsLoading(true)
        setError(null)
        const data = await getRecentComparisons()
        setComparisons(data)
      } catch (err) {
        console.error('Failed to fetch recent comparisons:', err)
        setError('Unable to load recent comparisons')
      } finally {
        setIsLoading(false)
      }
    }

    fetchRecentComparisons()
  }, [])

  const handleComparisonClick = (comparison) => {
    // Navigate to comparison results page using the stored comparison ID
    if (comparison.comparisonId) {
      navigate(`/comparison/${comparison.comparisonId}`)
    }
  }

  // Don't render section if there are no comparisons and not loading
  if (!isLoading && comparisons.length === 0 && !error) {
    return null
  }

  return (
    <section className="mt-12 animate-fadeInUp" style={{ animationDelay: '0.4s' }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display text-xl md:text-2xl font-normal tracking-wide flex items-center gap-3"
          style={{ color: 'var(--silver-bright)' }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{
              background: 'var(--gold-brilliant)',
              boxShadow: '0 0 10px var(--gold-brilliant)',
            }}
          />
          Recent Comparisons
        </h2>
        {/* Future: View all history link */}
        {/* <a href="#" className="font-serif text-sm italic hover:text-gold-brilliant transition-colors" style={{ color: 'var(--gold-muted)' }}>
          View all history
        </a> */}
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="py-12 text-center">
          <LoadingSpinner size="md" className="mb-4" />
          <p className="text-sm" style={{ color: 'var(--silver-muted)' }}>
            Loading recent comparisons...
          </p>
        </div>
      )}

      {/* Error State */}
      {error && !isLoading && (
        <div
          className="py-8 text-center rounded"
          style={{
            background: 'linear-gradient(145deg, var(--noir-charcoal) 0%, var(--noir-slate) 100%)',
            border: '1px solid var(--noir-shadow)',
          }}
        >
          <p className="text-sm" style={{ color: 'var(--silver-muted)' }}>
            {error}
          </p>
        </div>
      )}

      {/* Comparisons List */}
      {!isLoading && !error && comparisons.length > 0 && (
        <div className="flex flex-col gap-3">
          {comparisons.map((comparison, index) => (
            <RecentComparisonItem
              key={comparison.id}
              comparison={comparison}
              rank={index + 1}
              onClick={() => handleComparisonClick(comparison)}
            />
          ))}
        </div>
      )}
    </section>
  )
}

function RecentComparisonItem({ comparison, rank, onClick }) {
  const { projectA, projectB, connectionCount, timestamp } = comparison

  return (
    <button
      onClick={onClick}
      className="recent-item w-full text-left flex items-center gap-4 md:gap-5 p-4 rounded transition-all duration-300"
      style={{
        background: 'linear-gradient(145deg, var(--noir-charcoal) 0%, var(--noir-slate) 100%)',
        border: '1px solid var(--noir-shadow)',
      }}
    >
      {/* Rank */}
      <span
        className="font-display text-lg md:text-xl font-bold w-6 md:w-8 text-center flex-shrink-0"
        style={{ color: 'var(--gold-dark)' }}
      >
        {rank}
      </span>

      {/* Overlapping Posters */}
      <div className="flex items-center flex-shrink-0">
        <PosterThumbnail project={projectA} className="z-10" />
        <PosterThumbnail project={projectB} className="-ml-3 z-0" />
      </div>

      {/* Titles and Meta */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className="font-display text-sm md:text-base truncate"
            style={{ color: 'var(--silver-bright)' }}
          >
            {projectA.title}
          </span>
          <span
            className="font-serif text-xs md:text-sm italic"
            style={{ color: 'var(--gold-dark)' }}
          >
            vs
          </span>
          <span
            className="font-display text-sm md:text-base truncate"
            style={{ color: 'var(--silver-bright)' }}
          >
            {projectB.title}
          </span>
        </div>
        <div
          className="flex items-center gap-3 md:gap-4 mt-1 text-xs md:text-sm"
          style={{ color: 'var(--silver-muted)' }}
        >
          <span
            className="flex items-center gap-1.5"
            style={{ color: 'var(--gold-muted)' }}
          >
            <Users size={14} />
            {connectionCount} connection{connectionCount !== 1 ? 's' : ''}
          </span>
          <span className="italic">{formatRelativeTime(timestamp)}</span>
        </div>
      </div>

      {/* Arrow */}
      <ChevronRight
        size={20}
        className="flex-shrink-0 transition-all duration-300"
        style={{ color: 'var(--silver-muted)' }}
      />
    </button>
  )
}

function PosterThumbnail({ project, className = '' }) {
  const posterUrl = project.posterPath ? getPosterUrl(project.posterPath, 'w92') : null

  return (
    <div
      className={`w-10 h-14 md:w-11 md:h-16 rounded overflow-hidden flex-shrink-0 transition-all duration-300 ${className}`}
      style={{
        border: '2px solid var(--noir-shadow)',
        background: 'var(--noir-slate)',
      }}
    >
      {posterUrl ? (
        <img
          src={posterUrl}
          alt={project.title}
          className="w-full h-full object-cover"
        />
      ) : (
        <div
          className="w-full h-full flex items-center justify-center"
          style={{ background: 'var(--noir-slate)' }}
        >
          {project.mediaType === 'movie' ? (
            <Film size={16} style={{ color: 'var(--silver-muted)' }} />
          ) : (
            <Tv size={16} style={{ color: 'var(--silver-muted)' }} />
          )}
        </div>
      )}
    </div>
  )
}

export default RecentComparisons
