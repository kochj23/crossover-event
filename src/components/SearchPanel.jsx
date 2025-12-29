import { useState, useEffect, useRef, useCallback } from 'react'
import { Search, X, Film, Tv } from 'lucide-react'
import { searchMedia, getPosterUrl } from '../services/cloudFunctions'
import LoadingSpinner from './LoadingSpinner'

function SearchPanel({ projectA, projectB, onProjectAChange, onProjectBChange, onCompare, isLoading }) {
  return (
    <section className="animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
      {/* Section Header */}
      <div className="text-center mb-10">
        <h2 className="font-display text-2xl md:text-3xl font-normal tracking-wide"
          style={{ color: 'var(--silver-bright)' }}
        >
          Discover Hidden Connections
        </h2>
      </div>

      {/* Search Panels - Dual Projector Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-6 lg:gap-8 items-start max-w-5xl mx-auto mb-8">
        <SearchInput
          label="Project A"
          value={projectA}
          onChange={onProjectAChange}
          placeholder="Search film or television..."
          animationClass="animate-slideInLeft"
        />

        {/* Versus Connector */}
        <div className="hidden lg:flex flex-col items-center justify-center gap-2 pt-8" style={{ color: 'var(--gold-muted)' }}>
          <div className="w-[2px] h-10" style={{ background: 'linear-gradient(to bottom, transparent, var(--gold-dark), transparent)' }} />
          <span className="font-serif text-lg italic">versus</span>
          <div className="w-[2px] h-10" style={{ background: 'linear-gradient(to bottom, transparent, var(--gold-dark), transparent)' }} />
        </div>

        {/* Mobile versus */}
        <div className="flex lg:hidden items-center justify-center gap-4 py-2" style={{ color: 'var(--gold-muted)' }}>
          <div className="h-[1px] w-12" style={{ background: 'linear-gradient(to right, transparent, var(--gold-dark), transparent)' }} />
          <span className="font-serif text-base italic">versus</span>
          <div className="h-[1px] w-12" style={{ background: 'linear-gradient(to right, transparent, var(--gold-dark), transparent)' }} />
        </div>

        <SearchInput
          label="Project B"
          value={projectB}
          onChange={onProjectBChange}
          placeholder="Search film or television..."
          animationClass="animate-slideInRight"
        />
      </div>

      {/* CTA Buttons */}
      <div className="flex justify-center gap-4">
        <button
          onClick={onCompare}
          disabled={!projectA || !projectB || isLoading}
          className="btn-primary"
        >
          {isLoading ? 'Searching...' : 'Reveal Connections'}
        </button>

        <button
          onClick={() => {
            onProjectAChange(null)
            onProjectBChange(null)
          }}
          className="btn-secondary"
        >
          Clear
        </button>
      </div>
    </section>
  )
}

function SearchInput({ label, value, onChange, placeholder, animationClass }) {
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

  const handleClear = () => {
    onChange(null)
    setQuery('')
  }

  return (
    <div className={`search-card ${animationClass}`} style={{ animationDelay: '0.3s' }}>
      {/* Label with indicator dot */}
      <div className="flex items-center gap-2 mb-4">
        <div className="w-2 h-2 rounded-full"
          style={{
            background: 'var(--gold-brilliant)',
            boxShadow: '0 0 10px var(--gold-brilliant)'
          }}
        />
        <label className="text-xs font-semibold tracking-[0.2em] uppercase"
          style={{ color: 'var(--gold-muted)' }}
        >
          {label}
        </label>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: 'var(--silver-muted)' }}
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
          className="input-noir"
        />
        {isSearching && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2">
            <LoadingSpinner size="sm" />
          </div>
        )}
      </div>

      {/* Selected Preview */}
      {value && (
        <div className="mt-4 flex gap-3 p-3 rounded"
          style={{
            background: 'rgba(0, 0, 0, 0.3)',
            border: '1px solid var(--noir-shadow)'
          }}
        >
          {value.posterPath ? (
            <img
              src={getPosterUrl(value.posterPath, 'w92')}
              alt={value.title}
              className="w-14 h-20 object-cover rounded flex-shrink-0"
              style={{ boxShadow: '0 4px 20px rgba(0, 0, 0, 0.5)' }}
            />
          ) : (
            <div className="w-14 h-20 rounded flex items-center justify-center flex-shrink-0"
              style={{ background: 'var(--noir-slate)' }}
            >
              {value.type === 'movie' ? (
                <Film size={24} style={{ color: 'var(--silver-muted)' }} />
              ) : (
                <Tv size={24} style={{ color: 'var(--silver-muted)' }} />
              )}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h4 className="font-display text-base truncate" style={{ color: 'var(--silver-bright)' }}>
                {value.title}
              </h4>
              <button
                onClick={handleClear}
                className="p-1 rounded transition-colors hover:bg-white/10 flex-shrink-0"
                style={{ color: 'var(--silver-muted)' }}
                aria-label="Clear selection"
              >
                <X size={14} />
              </button>
            </div>
            <p className="text-sm" style={{ color: 'var(--silver-muted)' }}>
              {value.releaseDate && value.releaseDate.split('-')[0]}
              {' '}&bull;{' '}
              {value.type === 'movie' ? 'Film' : 'TV Series'}
            </p>
          </div>
        </div>
      )}

      {/* Dropdown Results */}
      {showDropdown && (query.length >= 2 || results.length > 0) && (
        <div
          ref={dropdownRef}
          className="dropdown-noir mt-2"
        >
          {error && (
            <div className="p-3 text-sm" style={{ color: 'var(--crimson-velvet)' }}>
              {error}
            </div>
          )}

          {!error && results.length === 0 && query.length >= 2 && !isSearching && (
            <div className="p-4 text-sm text-center" style={{ color: 'var(--silver-muted)' }}>
              No results found. Try a different search.
            </div>
          )}

          {results.map((item, index) => (
            <button
              key={`${item.type}-${item.id}`}
              onClick={() => handleSelect(item)}
              className="dropdown-item w-full text-left"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              {item.posterPath ? (
                <img
                  src={getPosterUrl(item.posterPath, 'w92')}
                  alt={item.title}
                  className="w-10 h-14 object-cover rounded flex-shrink-0"
                />
              ) : (
                <div className="w-10 h-14 rounded flex items-center justify-center flex-shrink-0"
                  style={{ background: 'var(--noir-slate)' }}
                >
                  {item.type === 'movie' ? (
                    <Film size={18} style={{ color: 'var(--silver-muted)' }} />
                  ) : (
                    <Tv size={18} style={{ color: 'var(--silver-muted)' }} />
                  )}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="font-display text-sm truncate" style={{ color: 'var(--silver-bright)' }}>
                  {item.title}
                </div>
                <div className="text-xs" style={{ color: 'var(--silver-muted)' }}>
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

export default SearchPanel
