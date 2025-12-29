import { describe, test, expect } from 'vitest'
import {
  compareCreditsLogic,
  isDirector,
  isWriter,
  deduplicateById,
  normalizeCredits,
  createProjectHash,
} from '../utils/compareLogic.js'

describe('compareCreditsLogic', () => {
  test('should return empty arrays if no shared people', () => {
    const creditsA = { cast: [{ id: 1, name: 'Person A', character: 'Role A' }], crew: [] }
    const creditsB = { cast: [{ id: 2, name: 'Person B', character: 'Role B' }], crew: [] }

    const result = compareCreditsLogic(creditsA, creditsB, 'Project A', 'Project B')

    expect(result.cast).toEqual([])
    expect(result.crew).toEqual([])
    expect(result.directors).toEqual([])
    expect(result.writers).toEqual([])
  })

  test('should find shared cast members by ID', () => {
    const creditsA = {
      cast: [{ id: 1, name: 'Actor', character: 'Role A', profilePath: '/path.jpg' }],
      crew: []
    }
    const creditsB = {
      cast: [{ id: 1, name: 'Actor', character: 'Role B', profilePath: '/path.jpg' }],
      crew: []
    }

    const result = compareCreditsLogic(creditsA, creditsB, 'Project A', 'Project B')

    expect(result.cast).toHaveLength(1)
    expect(result.cast[0].roleA).toBe('Role A')
    expect(result.cast[0].roleB).toBe('Role B')
    expect(result.cast[0].name).toBe('Actor')
  })

  test('should categorize directors correctly', () => {
    const creditsA = {
      cast: [],
      crew: [{ id: 1, name: 'Director', job: 'Director', department: 'Directing', profilePath: null }]
    }
    const creditsB = {
      cast: [],
      crew: [{ id: 1, name: 'Director', job: 'Director', department: 'Directing', profilePath: null }]
    }

    const result = compareCreditsLogic(creditsA, creditsB, 'Project A', 'Project B')

    expect(result.directors).toHaveLength(1)
    expect(result.directors[0].category).toBe('director')
  })

  test('should categorize writers correctly', () => {
    const creditsA = {
      cast: [],
      crew: [{ id: 1, name: 'Writer', job: 'Screenplay', department: 'Writing', profilePath: null }]
    }
    const creditsB = {
      cast: [],
      crew: [{ id: 1, name: 'Writer', job: 'Writer', department: 'Writing', profilePath: null }]
    }

    const result = compareCreditsLogic(creditsA, creditsB, 'Project A', 'Project B')

    expect(result.writers).toHaveLength(1)
    expect(result.writers[0].category).toBe('writer')
  })

  test('should sort results alphabetically', () => {
    const creditsA = {
      cast: [
        { id: 1, name: 'Zoe', character: 'A', profilePath: null },
        { id: 2, name: 'Alice', character: 'B', profilePath: null },
      ],
      crew: []
    }
    const creditsB = {
      cast: [
        { id: 1, name: 'Zoe', character: 'C', profilePath: null },
        { id: 2, name: 'Alice', character: 'D', profilePath: null },
      ],
      crew: []
    }

    const result = compareCreditsLogic(creditsA, creditsB, 'PA', 'PB')

    expect(result.cast[0].name).toBe('Alice')
    expect(result.cast[1].name).toBe('Zoe')
  })

  test('should not include directors in crew list', () => {
    const creditsA = {
      cast: [],
      crew: [
        { id: 1, name: 'Person', job: 'Director', department: 'Directing', profilePath: null },
        { id: 1, name: 'Person', job: 'Producer', department: 'Production', profilePath: null },
      ]
    }
    const creditsB = {
      cast: [],
      crew: [
        { id: 1, name: 'Person', job: 'Director', department: 'Directing', profilePath: null },
      ]
    }

    const result = compareCreditsLogic(creditsA, creditsB, 'PA', 'PB')

    expect(result.directors).toHaveLength(1)
    expect(result.crew).toHaveLength(0)
  })
})

describe('isDirector', () => {
  test('should return true for directing department', () => {
    expect(isDirector({ job: 'Something', department: 'Directing' })).toBe(true)
  })

  test('should return true for director job', () => {
    expect(isDirector({ job: 'Director', department: 'Production' })).toBe(true)
  })

  test('should return true for assistant director', () => {
    expect(isDirector({ job: 'Assistant Director', department: 'Production' })).toBe(true)
  })

  test('should return true for creator job', () => {
    expect(isDirector({ job: 'creator', department: 'Production' })).toBe(true)
  })

  test('should return false for non-director roles', () => {
    expect(isDirector({ job: 'Writer', department: 'Writing' })).toBe(false)
    expect(isDirector({ job: 'Composer', department: 'Sound' })).toBe(false)
  })
})

describe('isWriter', () => {
  test('should return true for writing department', () => {
    expect(isWriter({ job: 'Something', department: 'Writing' })).toBe(true)
  })

  test('should return true for writer job', () => {
    expect(isWriter({ job: 'Writer', department: 'Production' })).toBe(true)
  })

  test('should return true for screenplay job', () => {
    expect(isWriter({ job: 'Screenplay', department: 'Production' })).toBe(true)
  })

  test('should return true for story job', () => {
    expect(isWriter({ job: 'Story', department: 'Production' })).toBe(true)
  })

  test('should return false for non-writer roles', () => {
    expect(isWriter({ job: 'Director', department: 'Directing' })).toBe(false)
    expect(isWriter({ job: 'Composer', department: 'Sound' })).toBe(false)
  })
})

describe('deduplicateById', () => {
  test('should remove duplicate items by id', () => {
    const items = [
      { id: 1, name: 'A' },
      { id: 2, name: 'B' },
      { id: 1, name: 'A duplicate' },
    ]

    const result = deduplicateById(items)

    expect(result).toHaveLength(2)
    expect(result[0].name).toBe('A')
    expect(result[1].name).toBe('B')
  })

  test('should return empty array for empty input', () => {
    expect(deduplicateById([])).toEqual([])
  })

  test('should keep first occurrence', () => {
    const items = [
      { id: 1, name: 'First' },
      { id: 1, name: 'Second' },
    ]

    const result = deduplicateById(items)

    expect(result[0].name).toBe('First')
  })
})

describe('normalizeCredits', () => {
  test('should normalize movie credits', () => {
    const data = {
      cast: [
        { id: 1, name: 'Actor', character: 'Role', profile_path: '/path.jpg', order: 0 }
      ],
      crew: [
        { id: 2, name: 'Director', job: 'Director', department: 'Directing', profile_path: null }
      ]
    }

    const result = normalizeCredits(data, 'movie')

    expect(result.cast[0].id).toBe(1)
    expect(result.cast[0].character).toBe('Role')
    expect(result.cast[0].profilePath).toBe('/path.jpg')
    expect(result.crew[0].job).toBe('Director')
  })

  test('should normalize TV credits with roles array', () => {
    const data = {
      cast: [
        {
          id: 1,
          name: 'Actor',
          roles: [{ character: 'Role 1' }, { character: 'Role 2' }],
          profile_path: '/path.jpg',
          order: 0
        }
      ],
      crew: [
        {
          id: 2,
          name: 'Director',
          jobs: [{ job: 'Director' }, { job: 'Executive Producer' }],
          department: 'Directing',
          profile_path: null
        }
      ]
    }

    const result = normalizeCredits(data, 'tv')

    expect(result.cast[0].character).toBe('Role 1, Role 2')
    expect(result.crew[0].job).toBe('Director, Executive Producer')
  })

  test('should handle missing data gracefully', () => {
    const data = {}

    const result = normalizeCredits(data, 'movie')

    expect(result.cast).toEqual([])
    expect(result.crew).toEqual([])
  })

  test('should handle missing character in movie', () => {
    const data = {
      cast: [{ id: 1, name: 'Actor', profile_path: null, order: 0 }],
      crew: []
    }

    const result = normalizeCredits(data, 'movie')

    expect(result.cast[0].character).toBe('')
  })
})

describe('createProjectHash', () => {
  test('should create consistent hash regardless of order', () => {
    const hash1 = createProjectHash(100, 200)
    const hash2 = createProjectHash(200, 100)

    expect(hash1).toBe(hash2)
  })

  test('should create hash with underscore separator', () => {
    const hash = createProjectHash(100, 200)

    expect(hash).toBe('100_200')
  })

  test('should handle string ids', () => {
    const hash = createProjectHash('abc', 'xyz')

    expect(hash).toBe('abc_xyz')
  })
})
