import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import SearchPanel from '../components/SearchPanel'
import ResultsPanel from '../components/ResultsPanel'
import FilmStrip from '../components/FilmStrip'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'
import ShareButton from '../components/ShareButton'
import { getMediaCredits } from '../services/cloudFunctions'
import { compareCredits } from '../utils/compareCredits'

function HomePage() {
  const navigate = useNavigate()
  const [projectA, setProjectA] = useState(null)
  const [projectB, setProjectB] = useState(null)
  const [results, setResults] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleCompare = useCallback(async () => {
    if (!projectA || !projectB) return

    setIsLoading(true)
    setError(null)
    setResults(null)

    try {
      const [creditsA, creditsB] = await Promise.all([
        getMediaCredits(projectA.id, projectA.type),
        getMediaCredits(projectB.id, projectB.type),
      ])

      const comparisonResults = compareCredits(
        creditsA,
        creditsB,
        projectA.title,
        projectB.title
      )

      setResults(comparisonResults)
    } catch (err) {
      console.error('Comparison error:', err)
      setError('Something went wrong while comparing. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }, [projectA, projectB])

  const shareUrl = results
    ? `${window.location.origin}/comparison/demo`
    : null

  return (
    <div className="max-w-[1280px] mx-auto px-7 md:px-14 py-14 relative z-[1]">
      {/* Search Section */}
      <SearchPanel
        projectA={projectA}
        projectB={projectB}
        onProjectAChange={setProjectA}
        onProjectBChange={setProjectB}
        onCompare={handleCompare}
        isLoading={isLoading}
      />

      <FilmStrip />

      {/* Error State */}
      {error && (
        <div className="mb-8">
          <ErrorMessage
            message={error}
            onRetry={handleCompare}
            onDismiss={() => setError(null)}
            type="error"
          />
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="py-16 text-center">
          <LoadingSpinner size="lg" className="mb-4" />
          <p style={{ color: '#a89f8f' }}>
            Finding connections between {projectA?.title} and {projectB?.title}...
          </p>
        </div>
      )}

      {/* Results Section */}
      {results && !isLoading && (
        <>
          {/* Share Button */}
          <div className="mb-6 flex justify-end">
            <ShareButton
              url={shareUrl}
              projectATitle={projectA?.title}
              projectBTitle={projectB?.title}
            />
          </div>

          <ResultsPanel
            results={results}
            projectA={projectA}
            projectB={projectB}
          />

          <FilmStrip className="mt-12" />
        </>
      )}
    </div>
  )
}

export default HomePage
