import { useRef, useEffect } from 'react'
import { Star, Clapperboard, PenTool, Users } from 'lucide-react'
import { getProfileUrl } from '../services/cloudFunctions'
import { hasSharedPeople, getTotalSharedCount } from '../utils/compareCredits'

function ResultsPanel({ results, projectA, projectB }) {
  if (!results) return null

  const hasResults = hasSharedPeople(results)
  const totalCount = getTotalSharedCount(results)

  return (
    <section className="animate-fadeInUp mt-12">
      {/* Results Header */}
      <div className="text-center mb-10">
        <div className="flex items-center justify-center gap-4 mb-2">
          <div className="h-[1px] w-16" style={{ background: 'linear-gradient(to right, transparent, var(--gold-dark))' }} />
          <span className="font-display text-lg tracking-widest uppercase" style={{ color: 'var(--gold-brilliant)' }}>
            {hasResults ? (
              <>
                <span className="text-4xl font-bold">{totalCount}</span>
                {' '}Connection{totalCount !== 1 ? 's' : ''} Discovered
              </>
            ) : (
              'Results'
            )}
          </span>
          <div className="h-[1px] w-16" style={{ background: 'linear-gradient(to left, transparent, var(--gold-dark))' }} />
        </div>
      </div>

      {!hasResults ? (
        <EmptyState projectA={projectA} projectB={projectB} />
      ) : (
        <div className="space-y-12">
          {results.directors.length > 0 && (
            <ResultsCategory
              title="Directors"
              icon={<Clapperboard size={22} style={{ color: 'var(--gold-muted)' }} />}
              people={results.directors}
            />
          )}

          {results.writers.length > 0 && (
            <ResultsCategory
              title="Writers"
              icon={<PenTool size={22} style={{ color: 'var(--gold-muted)' }} />}
              people={results.writers}
            />
          )}

          {results.cast.length > 0 && (
            <ResultsCategory
              title="Cast"
              icon={<Star size={22} style={{ color: 'var(--gold-muted)' }} />}
              people={results.cast}
            />
          )}

          {results.crew.length > 0 && (
            <ResultsCategory
              title="Crew"
              icon={<Users size={22} style={{ color: 'var(--gold-muted)' }} />}
              people={results.crew}
            />
          )}
        </div>
      )}
    </section>
  )
}

function ResultsCategory({ title, icon, people }) {
  return (
    <div className="animate-fadeIn">
      <div className="category-header">
        <div className="flex items-center gap-3">
          {icon}
          <h3 className="font-display text-xl tracking-wide" style={{ color: 'var(--silver-bright)' }}>
            {title}
          </h3>
        </div>
        <span className="category-count">{people.length}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {people.map((person, index) => (
          <PersonCard
            key={person.id}
            person={person}
            index={index}
          />
        ))}
      </div>
    </div>
  )
}

function PersonCard({ person, index }) {
  const cardRef = useRef(null)

  useEffect(() => {
    const card = cardRef.current
    if (!card) return

    const handleMouseMove = (e) => {
      const rect = card.getBoundingClientRect()
      const x = ((e.clientX - rect.left) / rect.width) * 100
      const y = ((e.clientY - rect.top) / rect.height) * 100
      card.style.setProperty('--mouse-x', `${x}%`)
      card.style.setProperty('--mouse-y', `${y}%`)
    }

    card.addEventListener('mousemove', handleMouseMove)
    return () => card.removeEventListener('mousemove', handleMouseMove)
  }, [])

  return (
    <div
      ref={cardRef}
      className="person-card animate-fadeInUp"
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      <div className="flex gap-4 p-4 relative z-10">
        {/* Photo */}
        <div className="flex-shrink-0">
          {person.profilePath ? (
            <img
              src={getProfileUrl(person.profilePath, 'w185')}
              alt={person.name}
              className="w-16 h-16 rounded-full object-cover"
              style={{ border: '2px solid var(--noir-shadow)' }}
            />
          ) : (
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center"
              style={{ background: 'var(--noir-slate)', border: '2px solid var(--noir-shadow)' }}
            >
              <span className="font-display text-xl" style={{ color: 'var(--silver-muted)' }}>
                {person.name.charAt(0)}
              </span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <h4 className="font-display text-base mb-2 truncate" style={{ color: 'var(--silver-bright)' }}>
            {person.name}
          </h4>

          <div className="text-xs space-y-1" style={{ color: 'var(--silver-muted)' }}>
            <div className="flex gap-2">
              <span className="flex-shrink-0" style={{ color: 'var(--gold-muted)' }}>
                {truncateTitle(person.projectATitle)}:
              </span>
              <span className="truncate">{person.roleA || 'Unknown'}</span>
            </div>
            <div className="flex gap-2">
              <span className="flex-shrink-0" style={{ color: 'var(--gold-muted)' }}>
                {truncateTitle(person.projectBTitle)}:
              </span>
              <span className="truncate">{person.roleB || 'Unknown'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function truncateTitle(title, maxLength = 15) {
  if (!title) return ''
  return title.length > maxLength ? title.substring(0, maxLength) + '...' : title
}

function EmptyState({ projectA, projectB }) {
  return (
    <div
      className="text-center py-16 px-6 rounded"
      style={{
        background: 'linear-gradient(145deg, var(--noir-charcoal), var(--noir-slate))',
        border: '1px solid var(--noir-shadow)',
      }}
    >
      <div className="text-5xl mb-6 opacity-40" style={{ color: 'var(--gold-muted)' }}>
        &#10022;
      </div>
      <p className="font-display text-xl mb-3" style={{ color: 'var(--silver-bright)' }}>
        No Connections Found
      </p>
      <p className="text-sm max-w-md mx-auto" style={{ color: 'var(--silver-muted)' }}>
        {projectA?.title} and {projectB?.title} don't appear to share any cast or crew members.
        Try comparing different projects.
      </p>
    </div>
  )
}

export default ResultsPanel
