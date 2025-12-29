import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import ResultsPanel from '../components/ResultsPanel'
import FilmStrip from '../components/FilmStrip'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'
import ShareButton from '../components/ShareButton'
import { getPosterUrl, getComparison as fetchComparison } from '../services/cloudFunctions'
import { Film, Tv, ArrowLeft } from 'lucide-react'

function ComparisonView() {
  const { comparisonId } = useParams()
  const [comparison, setComparison] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function loadComparison() {
      setIsLoading(true)
      setError(null)

      try {
        // Fetch comparison from Cloud Function
        const data = await fetchComparison(comparisonId)
        setComparison({
          id: data.id,
          projectA: data.projectA,
          projectB: data.projectB,
          results: data.results,
        })
      } catch (err) {
        console.error('Error loading comparison:', err)
        setError('This comparison no longer exists or the link is invalid.')
      } finally {
        setIsLoading(false)
      }
    }

    loadComparison()
  }, [comparisonId])

  const shareUrl = `${window.location.origin}/comparison/${comparisonId}`

  if (isLoading) {
    return (
      <div className="max-w-[1280px] mx-auto px-7 md:px-14 py-14 relative z-[1]">
        <div className="py-16 text-center">
          <LoadingSpinner size="lg" className="mb-4" />
          <p style={{ color: '#a89f8f' }}>Loading comparison...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-[1280px] mx-auto px-7 md:px-14 py-14 relative z-[1]">
        <div className="max-w-md mx-auto">
          <ErrorMessage
            message={error}
            type="info"
          />
          <div className="mt-6 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded text-sm font-display uppercase tracking-wider transition-all hover:scale-105"
              style={{
                background: 'linear-gradient(135deg, #d4af37 0%, #f59e0b 100%)',
                color: '#1a1410',
              }}
            >
              <ArrowLeft size={18} />
              Create New Comparison
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!comparison) return null

  const { projectA, projectB, results } = comparison

  return (
    <div className="max-w-[1280px] mx-auto px-7 md:px-14 py-14 relative z-[1]">
      {/* Back Link */}
      <Link
        to="/"
        className="inline-flex items-center gap-2 mb-8 text-sm transition-colors hover:opacity-80"
        style={{ color: '#d4af37' }}
      >
        <ArrowLeft size={18} />
        New Comparison
      </Link>

      {/* Projects Header */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
        <ProjectHeader project={projectA} />
        <ProjectHeader project={projectB} />
      </div>

      {/* Share Button */}
      <div className="mb-6 flex justify-end">
        <ShareButton
          url={shareUrl}
          projectATitle={projectA.title}
          projectBTitle={projectB.title}
        />
      </div>

      <FilmStrip />

      {/* Results */}
      <ResultsPanel
        results={results}
        projectA={projectA}
        projectB={projectB}
      />

      <FilmStrip className="mt-12" />
    </div>
  )
}

function ProjectHeader({ project }) {
  return (
    <div
      className="flex gap-4 p-4 rounded"
      style={{
        background: 'linear-gradient(135deg, #2a2218 0%, #3d342a 100%)',
        border: '1px solid #8b6f47',
      }}
    >
      {project.posterPath ? (
        <img
          src={getPosterUrl(project.posterPath)}
          alt={project.title}
          className="w-20 h-[120px] object-cover rounded flex-shrink-0"
          style={{ border: '1px solid #8b6f47' }}
        />
      ) : (
        <div
          className="w-20 h-[120px] rounded flex items-center justify-center flex-shrink-0"
          style={{
            background: 'linear-gradient(135deg, #3d342a 0%, #5a504a 100%)',
            border: '1px solid #8b6f47',
          }}
        >
          {project.type === 'movie' ? (
            <Film size={32} style={{ color: '#8b6f47' }} />
          ) : (
            <Tv size={32} style={{ color: '#8b6f47' }} />
          )}
        </div>
      )}

      <div className="flex-1 min-w-0">
        <h3
          className="font-serif text-lg font-semibold"
          style={{ color: '#fef3c7' }}
        >
          {project.title}
        </h3>

        <div
          className="text-xs uppercase tracking-wider mb-2"
          style={{ color: '#a89f8f' }}
        >
          {project.type === 'movie' ? 'Film' : 'Television Series'}
        </div>

        <div className="text-sm" style={{ color: '#ddd6c4' }}>
          {project.releaseDate && project.releaseDate.split('-')[0]}
          {project.numberOfSeasons && ` • ${project.numberOfSeasons} Season${project.numberOfSeasons > 1 ? 's' : ''}`}
        </div>
      </div>
    </div>
  )
}

export default ComparisonView
