import { useState, useEffect, useRef, useCallback } from 'react'
import { Search, X, Film, Tv } from 'lucide-react'
import { searchMedia, getPosterUrl } from '../services/cloudFunctions'
import LoadingSpinner from './LoadingSpinner'

function SearchPanel({ projectA, projectB, onProjectAChange, onProjectBChange, onCompare, isLoading }) {
  return (
    <div
      className="mb-12 animate-fadeIn"
      style={{ animationDelay: '0.2s' }}
    >
      <h2
        className="font-serif text-3xl font-semibold mb-6 pb-3"
        style={{
          color: '#fef3c7',
          letterSpacing: '0.02em',
          borderBottom: '2px solid #8b6f47',
        }}
      >
        Find Connections
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-7 mb-6">
        <SearchInput
          label="Project A"
          value={projectA}
          onChange={onProjectAChange}
          placeholder="Search movie or TV show..."
        />
        <SearchInput
          label="Project B"
          value={projectB}
          onChange={onProjectBChange}
          placeholder="Search movie or TV show..."
        />
      </div>

      <div className="flex gap-3">
        <button
          onClick={onCompare}
          disabled={!projectA || !projectB || isLoading}
          className="font-display text-sm font-normal tracking-wider uppercase px-7 py-3 rounded transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.04] disabled:hover:scale-100"
          style={{
            background: 'linear-gradient(135deg, #d4af37 0%, #f59e0b 100%)',
            color: '#1a1410',
            boxShadow: '0 4px 12px rgba(212, 175, 55, 0.25)',
          }}
        >
          {isLoading ? 'Comparing...' : 'Compare'}
        </button>

        <button
          onClick={() => {
            onProjectAChange(null)
            onProjectBChange(null)
          }}
          className="font-display text-sm font-normal tracking-wider uppercase px-7 py-3 rounded transition-all hover:scale-[1.02]"
          style={{
            backgroundColor: 'transparent',
            border: '2px solid #8b6f47',
            color: '#d4af37',
          }}
        >
          Clear
        </button>
      </div>

      {/* Selected Projects Display */}
      {(projectA || projectB) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6">
          {projectA && <ProjectCard project={projectA} onClear={() => onProjectAChange(null)} />}
          {projectB && <ProjectCard project={projectB} onClear={() => onProjectBChange(null)} />}
        </div>
      )}
    </div>
  )
}

function SearchInput({ label, value, onChange, placeholder }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)
  const [error, setError] = useState(null)
  const inputRef = useRef(null)
  const dropdownRef = useRef(null)
  const debounceRef = useRef(null)

  const performSearch = useCallback(async (searchQuery) => {
    if (!searchQuery || searchQuery.length < 2) {
      setResults([])
      return
    }

    setIsSearching(true)
    setError(null)

    try {
      const searchResults = await searchMedia(searchQuery)
      setResults(searchResults.slice(0, 8))
    } catch (err) {
      setError('Unable to search. Please try again.')
      setResults([])
    } finally {
      setIsSearching(false)
    }
  }, [])

  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    debounceRef.current = setTimeout(() => {
      performSearch(query)
    }, 300)

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [query, performSearch])

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target) &&
        inputRef.current &&
        !inputRef.current.contains(event.target)
      ) {
        setShowDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelect = (item) => {
    onChange(item)
    setQuery('')
    setResults([])
    setShowDropdown(false)
  }

  return (
    <div className="flex flex-col relative">
      <label
        className="text-xs font-semibold tracking-wider uppercase mb-2"
        style={{ color: '#a89f8f' }}
      >
        {label}
      </label>

      <div className="relative">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: '#a89f8f' }}
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setShowDropdown(true)
          }}
          onFocus={() => setShowDropdown(true)}
          placeholder={value ? value.title : placeholder}
          className="w-full pl-10 pr-4 py-3 text-base font-sans rounded transition-all"
          style={{
            backgroundColor: '#2a2218',
            border: '2px solid #8b6f47',
            color: '#fef3c7',
          }}
        />
        {isSearching && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <LoadingSpinner size="sm" />
          </div>
        )}
      </div>

      {/* Dropdown Results */}
      {showDropdown && (query.length >= 2 || results.length > 0) && (
        <div
          ref={dropdownRef}
          className="absolute top-full left-0 right-0 mt-1 rounded shadow-2xl z-50 max-h-80 overflow-y-auto"
          style={{
            backgroundColor: '#2a2218',
            border: '1px solid #8b6f47',
          }}
        >
          {error && (
            <div className="p-3 text-sm" style={{ color: '#a85230' }}>
              {error}
            </div>
          )}

          {!error && results.length === 0 && query.length >= 2 && !isSearching && (
            <div className="p-3 text-sm" style={{ color: '#a89f8f' }}>
              No results found. Try a different search.
            </div>
          )}

          {results.map((item) => (
            <button
              key={`${item.type}-${item.id}`}
              onClick={() => handleSelect(item)}
              className="w-full flex items-center gap-3 p-3 text-left transition-colors hover:bg-white/5"
            >
              {item.posterPath ? (
                <img
                  src={getPosterUrl(item.posterPath, 'w92')}
                  alt={item.title}
                  className="w-10 h-14 object-cover rounded"
                />
              ) : (
                <div
                  className="w-10 h-14 rounded flex items-center justify-center"
                  style={{ backgroundColor: '#3d342a' }}
                >
                  {item.type === 'movie' ? (
                    <Film size={20} style={{ color: '#8b6f47' }} />
                  ) : (
                    <Tv size={20} style={{ color: '#8b6f47' }} />
                  )}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div
                  className="font-serif font-semibold truncate"
                  style={{ color: '#fef3c7' }}
                >
                  {item.title}
                </div>
                <div
                  className="text-xs uppercase tracking-wider"
                  style={{ color: '#a89f8f' }}
                >
                  {item.type === 'movie' ? 'Film' : 'TV Series'}
                  {item.releaseDate && ` • ${item.releaseDate.split('-')[0]}`}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function ProjectCard({ project, onClear }) {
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
        <div className="flex items-start justify-between gap-2">
          <h3
            className="font-serif text-base font-semibold truncate"
            style={{ color: '#fef3c7' }}
          >
            {project.title}
          </h3>
          <button
            onClick={onClear}
            className="p-1 rounded transition-colors hover:bg-white/10 flex-shrink-0"
            style={{ color: '#a89f8f' }}
            aria-label="Clear selection"
          >
            <X size={16} />
          </button>
        </div>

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

export default SearchPanel
