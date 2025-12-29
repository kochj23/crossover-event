import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import SearchPanel from '../components/SearchPanel'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'
import { compareProjects } from '../services/cloudFunctions'

function HomePage() {
  const navigate = useNavigate()
  const [projectA, setProjectA] = useState(null)
  const [projectB, setProjectB] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleCompare = useCallback(async () => {
    if (!projectA || !projectB) return

    setIsLoading(true)
    setError(null)

    try {
      const comparison = await compareProjects(projectA, projectB)
      navigate(`/comparison/${comparison.id}`)
    } catch (err) {
      console.error('Comparison error:', err)
      setError('Something went wrong while comparing. Please try again.')
      setIsLoading(false)
    }
  }, [projectA, projectB, navigate])

  return (
    <div className="py-4">
      {/* Search Section */}
      <SearchPanel
        projectA={projectA}
        projectB={projectB}
        onProjectAChange={setProjectA}
        onProjectBChange={setProjectB}
        onCompare={handleCompare}
        isLoading={isLoading}
      />

      {/* Error State */}
      {error && (
        <div className="mt-8 max-w-xl mx-auto">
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
        <div className="py-20 text-center animate-fadeIn">
          <LoadingSpinner size="lg" className="mb-6" />
          <p className="font-serif text-lg italic" style={{ color: 'var(--silver-muted)' }}>
            Searching for connections...
          </p>
          <p className="text-sm mt-2" style={{ color: 'var(--silver-muted)', opacity: 0.7 }}>
            {projectA?.title} & {projectB?.title}
          </p>
        </div>
      )}
    </div>
  )
}

export default HomePage
