import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import ResultsPanel from '../components/ResultsPanel'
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
      <div className="py-20 text-center animate-fadeIn">
        <LoadingSpinner size="lg" className="mb-6" />
        <p className="font-serif text-lg italic" style={{ color: 'var(--silver-muted)' }}>
          Loading comparison...
        </p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="py-12">
        <div className="max-w-md mx-auto">
          <ErrorMessage message={error} type="info" />
          <div className="mt-8 text-center">
            <Link to="/" className="btn-primary inline-flex items-center gap-2">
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
    <div className="py-4 animate-fadeIn">
      {/* Back Link */}
      <Link
        to="/"
        className="inline-flex items-center gap-2 mb-8 text-sm transition-colors hover:opacity-80"
        style={{ color: 'var(--gold-muted)' }}
      >
        <ArrowLeft size={16} />
        <span>New Comparison</span>
      </Link>

      {/* Projects Header */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <ProjectHeader project={projectA} />
        <ProjectHeader project={projectB} />
      </div>

      {/* Share Button */}
      <div className="mb-8 flex justify-center">
        <ShareButton
          url={shareUrl}
          projectATitle={projectA.title}
          projectBTitle={projectB.title}
        />
      </div>

      {/* Results */}
      <ResultsPanel
        results={results}
        projectA={projectA}
        projectB={projectB}
      />
    </div>
  )
}

function ProjectHeader({ project }) {
  return (
    <div className="search-card flex gap-4">
      {project.posterPath ? (
        <img
          src={getPosterUrl(project.posterPath)}
          alt={project.title}
          className="w-20 h-28 object-cover rounded flex-shrink-0"
          style={{ boxShadow: '0 4px 20px rgba(0, 0, 0, 0.5)' }}
        />
      ) : (
        <div
          className="w-20 h-28 rounded flex items-center justify-center flex-shrink-0"
          style={{ background: 'var(--noir-slate)' }}
        >
          {project.type === 'movie' ? (
            <Film size={28} style={{ color: 'var(--silver-muted)' }} />
          ) : (
            <Tv size={28} style={{ color: 'var(--silver-muted)' }} />
          )}
        </div>
      )}

      <div className="flex-1 min-w-0">
        <h3 className="font-display text-xl mb-1" style={{ color: 'var(--silver-bright)' }}>
          {project.title}
        </h3>

        <div className="text-xs uppercase tracking-widest mb-2" style={{ color: 'var(--gold-muted)' }}>
          {project.type === 'movie' ? 'Film' : 'Television Series'}
        </div>

        <div className="text-sm" style={{ color: 'var(--silver-muted)' }}>
          {project.releaseDate && project.releaseDate.split('-')[0]}
        </div>
      </div>
    </div>
  )
}

export default ComparisonView
