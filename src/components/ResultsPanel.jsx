import { Star, Clapperboard, PenTool, Users } from 'lucide-react'
import { getProfileUrl } from '../services/cloudFunctions'
import { hasSharedPeople, getTotalSharedCount } from '../utils/compareCredits'

function ResultsPanel({ results, projectA, projectB }) {
  if (!results) return null

  const hasResults = hasSharedPeople(results)
  const totalCount = getTotalSharedCount(results)

  return (
    <div className="animate-fadeIn" style={{ animationDelay: '0.3s' }}>
      <h2
        className="font-serif text-3xl font-semibold mb-6 pb-3"
        style={{
          color: '#fef3c7',
          letterSpacing: '0.02em',
          borderBottom: '2px solid #8b6f47',
        }}
      >
        <span style={{ color: '#d4af37' }}>&#10022;</span> Shared Cast & Crew
        {hasResults && (
          <span
            className="ml-3 text-lg font-normal"
            style={{ color: '#a89f8f' }}
          >
            ({totalCount} connection{totalCount !== 1 ? 's' : ''})
          </span>
        )}
      </h2>

      {!hasResults ? (
        <EmptyState projectA={projectA} projectB={projectB} />
      ) : (
        <div className="space-y-10">
          {results.directors.length > 0 && (
            <ResultsCategory
              title="Directors"
              icon={<Clapperboard size={24} style={{ color: '#d4af37' }} />}
              people={results.directors}
              badgeColor="#b87333"
            />
          )}

          {results.writers.length > 0 && (
            <ResultsCategory
              title="Writers"
              icon={<PenTool size={24} style={{ color: '#d4af37' }} />}
              people={results.writers}
              badgeColor="#a85230"
            />
          )}

          {results.cast.length > 0 && (
            <ResultsCategory
              title="Cast Members"
              icon={<Star size={24} style={{ color: '#d4af37' }} />}
              people={results.cast}
              badgeColor="#d4af37"
            />
          )}

          {results.crew.length > 0 && (
            <ResultsCategory
              title="Production & Crew"
              icon={<Users size={24} style={{ color: '#d4af37' }} />}
              people={results.crew}
              badgeColor="#f59e0b"
            />
          )}
        </div>
      )}
    </div>
  )
}

function ResultsCategory({ title, icon, people, badgeColor }) {
  return (
    <div>
      <h3
        className="font-serif text-2xl font-semibold mb-4 pb-3 flex items-center gap-3"
        style={{
          color: '#fef3c7',
          letterSpacing: '0.02em',
          borderBottom: '1px solid #8b6f47',
        }}
      >
        {icon}
        {title}
        <span
          className="text-base font-normal"
          style={{ color: '#a89f8f' }}
        >
          ({people.length})
        </span>
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
        {people.map((person) => (
          <PersonCard
            key={person.id}
            person={person}
            badgeColor={badgeColor}
          />
        ))}
      </div>
    </div>
  )
}

function PersonCard({ person, badgeColor }) {
  return (
    <div
      className="rounded overflow-hidden shadow-lg transition-all hover:scale-[1.02] animate-slideUp"
      style={{
        background: 'linear-gradient(135deg, #2a2218 0%, #3d342a 100%)',
        border: '1px solid #3d342a',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = '#8b6f47'
        e.currentTarget.style.boxShadow = '0 12px 32px rgba(212, 175, 55, 0.15)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = '#3d342a'
        e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.4)'
      }}
    >
      {person.profilePath ? (
        <img
          src={getProfileUrl(person.profilePath, 'w185')}
          alt={person.name}
          className="w-full h-[200px] object-cover"
          style={{ borderBottom: '2px solid #8b6f47' }}
        />
      ) : (
        <div
          className="w-full h-[200px] flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, #3d342a 0%, #5a504a 100%)',
            borderBottom: '2px solid #8b6f47',
          }}
        >
          <span
            className="font-serif text-4xl font-semibold"
            style={{ color: '#8b6f47' }}
          >
            {person.name.charAt(0)}
          </span>
        </div>
      )}

      <div className="p-4">
        <h4
          className="font-serif text-lg font-semibold italic mb-2"
          style={{ color: '#fef3c7' }}
        >
          {person.name}
        </h4>

        <div
          className="text-sm leading-relaxed mb-3"
          style={{ color: '#ddd6c4' }}
        >
          <div className="mb-1">
            <span style={{ color: '#a89f8f' }}>{person.projectATitle}:</span>{' '}
            {person.roleA || 'Unknown'}
          </div>
          <div>
            <span style={{ color: '#a89f8f' }}>{person.projectBTitle}:</span>{' '}
            {person.roleB || 'Unknown'}
          </div>
        </div>

        <span
          className="inline-block text-xs font-semibold px-2.5 py-1.5 rounded uppercase tracking-wider mt-2"
          style={{
            backgroundColor: badgeColor,
            color: '#1a1410',
          }}
        >
          {person.category}
        </span>
      </div>
    </div>
  )
}

function EmptyState({ projectA, projectB }) {
  return (
    <div
      className="text-center py-12 px-6 rounded"
      style={{
        backgroundColor: 'rgba(42, 34, 24, 0.5)',
        border: '1px solid #3d342a',
      }}
    >
      <div
        className="text-5xl mb-4 opacity-50"
        style={{ color: '#8b6f47' }}
      >
        &#10022;
      </div>
      <p
        className="text-lg mb-2"
        style={{ color: '#fef3c7' }}
      >
        No shared cast or crew found
      </p>
      <p
        className="text-sm"
        style={{ color: '#a89f8f' }}
      >
        {projectA?.title} and {projectB?.title} don't appear to share any cast or crew members.
        Try comparing different projects.
      </p>
    </div>
  )
}

export default ResultsPanel
