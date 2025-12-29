import { describe, test, expect } from 'vitest'
import { compareCredits, getTotalSharedCount, hasSharedPeople } from '../../utils/compareCredits'

describe('compareCredits', () => {
  test('should return empty arrays if no shared people', () => {
    const creditsA = { cast: [{ id: 1, name: 'Person A', character: 'Role A' }], crew: [] }
    const creditsB = { cast: [{ id: 2, name: 'Person B', character: 'Role B' }], crew: [] }

    const result = compareCredits(creditsA, creditsB, 'Project A', 'Project B')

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

    const result = compareCredits(creditsA, creditsB, 'Project A', 'Project B')

    expect(result.cast).toHaveLength(1)
    expect(result.cast[0].roleA).toBe('Role A')
    expect(result.cast[0].roleB).toBe('Role B')
    expect(result.cast[0].name).toBe('Actor')
    expect(result.cast[0].projectATitle).toBe('Project A')
    expect(result.cast[0].projectBTitle).toBe('Project B')
  })

  test('should categorize crew into directors', () => {
    const creditsA = {
      cast: [],
      crew: [
        { id: 1, name: 'Director Person', job: 'Director', department: 'Directing', profilePath: null }
      ]
    }
    const creditsB = {
      cast: [],
      crew: [
        { id: 1, name: 'Director Person', job: 'Director', department: 'Directing', profilePath: null }
      ]
    }

    const result = compareCredits(creditsA, creditsB, 'Project A', 'Project B')

    expect(result.directors).toHaveLength(1)
    expect(result.directors[0].name).toBe('Director Person')
    expect(result.directors[0].category).toBe('director')
  })

  test('should categorize crew into writers', () => {
    const creditsA = {
      cast: [],
      crew: [
        { id: 2, name: 'Writer Person', job: 'Screenplay', department: 'Writing', profilePath: null }
      ]
    }
    const creditsB = {
      cast: [],
      crew: [
        { id: 2, name: 'Writer Person', job: 'Writer', department: 'Writing', profilePath: null }
      ]
    }

    const result = compareCredits(creditsA, creditsB, 'Project A', 'Project B')

    expect(result.writers).toHaveLength(1)
    expect(result.writers[0].name).toBe('Writer Person')
    expect(result.writers[0].category).toBe('writer')
  })

  test('should categorize non-director/writer crew as crew', () => {
    const creditsA = {
      cast: [],
      crew: [
        { id: 3, name: 'Composer', job: 'Original Music Composer', department: 'Sound', profilePath: null }
      ]
    }
    const creditsB = {
      cast: [],
      crew: [
        { id: 3, name: 'Composer', job: 'Original Music Composer', department: 'Sound', profilePath: null }
      ]
    }

    const result = compareCredits(creditsA, creditsB, 'Project A', 'Project B')

    expect(result.crew).toHaveLength(1)
    expect(result.crew[0].name).toBe('Composer')
    expect(result.crew[0].category).toBe('crew')
  })

  test('should handle missing crew/cast gracefully', () => {
    const creditsA = { cast: [], crew: [] }
    const creditsB = { cast: [], crew: [] }

    const result = compareCredits(creditsA, creditsB, 'Project A', 'Project B')

    expect(result).toEqual({
      cast: [],
      crew: [],
      directors: [],
      writers: [],
    })
  })

  test('should sort results alphabetically by name', () => {
    const creditsA = {
      cast: [
        { id: 1, name: 'Zoe', character: 'Role A', profilePath: null },
        { id: 2, name: 'Alice', character: 'Role A', profilePath: null },
        { id: 3, name: 'Mike', character: 'Role A', profilePath: null },
      ],
      crew: []
    }
    const creditsB = {
      cast: [
        { id: 1, name: 'Zoe', character: 'Role B', profilePath: null },
        { id: 2, name: 'Alice', character: 'Role B', profilePath: null },
        { id: 3, name: 'Mike', character: 'Role B', profilePath: null },
      ],
      crew: []
    }

    const result = compareCredits(creditsA, creditsB, 'Project A', 'Project B')

    expect(result.cast[0].name).toBe('Alice')
    expect(result.cast[1].name).toBe('Mike')
    expect(result.cast[2].name).toBe('Zoe')
  })

  test('should deduplicate people who appear multiple times', () => {
    const creditsA = {
      cast: [],
      crew: [
        { id: 1, name: 'Multi-Role', job: 'Director', department: 'Directing', profilePath: null },
        { id: 1, name: 'Multi-Role', job: 'Producer', department: 'Production', profilePath: null },
      ]
    }
    const creditsB = {
      cast: [],
      crew: [
        { id: 1, name: 'Multi-Role', job: 'Director', department: 'Directing', profilePath: null },
      ]
    }

    const result = compareCredits(creditsA, creditsB, 'Project A', 'Project B')

    // Should only appear once in directors (not duplicated)
    expect(result.directors).toHaveLength(1)
  })

  test('should not include directors/writers in crew list', () => {
    const creditsA = {
      cast: [],
      crew: [
        { id: 1, name: 'Director', job: 'Director', department: 'Directing', profilePath: null },
        { id: 1, name: 'Director', job: 'Producer', department: 'Production', profilePath: null },
      ]
    }
    const creditsB = {
      cast: [],
      crew: [
        { id: 1, name: 'Director', job: 'Director', department: 'Directing', profilePath: null },
        { id: 1, name: 'Director', job: 'Producer', department: 'Production', profilePath: null },
      ]
    }

    const result = compareCredits(creditsA, creditsB, 'Project A', 'Project B')

    expect(result.directors).toHaveLength(1)
    expect(result.crew).toHaveLength(0) // Should not be in crew since they're a director
  })

  test('should use profilePath from either credit if available', () => {
    const creditsA = {
      cast: [{ id: 1, name: 'Actor', character: 'Role A', profilePath: null }],
      crew: []
    }
    const creditsB = {
      cast: [{ id: 1, name: 'Actor', character: 'Role B', profilePath: '/profile.jpg' }],
      crew: []
    }

    const result = compareCredits(creditsA, creditsB, 'Project A', 'Project B')

    expect(result.cast[0].profilePath).toBe('/profile.jpg')
  })

  test('should handle creator job as director category', () => {
    const creditsA = {
      cast: [],
      crew: [
        { id: 1, name: 'Creator Person', job: 'Creator', department: 'Production', profilePath: null }
      ]
    }
    const creditsB = {
      cast: [],
      crew: [
        { id: 1, name: 'Creator Person', job: 'Creator', department: 'Production', profilePath: null }
      ]
    }

    const result = compareCredits(creditsA, creditsB, 'Project A', 'Project B')

    expect(result.directors).toHaveLength(1)
    expect(result.directors[0].name).toBe('Creator Person')
  })
})

describe('getTotalSharedCount', () => {
  test('should return total count of all shared people', () => {
    const results = {
      cast: [{ id: 1 }, { id: 2 }],
      crew: [{ id: 3 }],
      directors: [{ id: 4 }],
      writers: [{ id: 5 }, { id: 6 }],
    }

    expect(getTotalSharedCount(results)).toBe(6)
  })

  test('should return 0 for empty results', () => {
    const results = {
      cast: [],
      crew: [],
      directors: [],
      writers: [],
    }

    expect(getTotalSharedCount(results)).toBe(0)
  })
})

describe('hasSharedPeople', () => {
  test('should return true if there are shared people', () => {
    const results = {
      cast: [{ id: 1 }],
      crew: [],
      directors: [],
      writers: [],
    }

    expect(hasSharedPeople(results)).toBe(true)
  })

  test('should return false if no shared people', () => {
    const results = {
      cast: [],
      crew: [],
      directors: [],
      writers: [],
    }

    expect(hasSharedPeople(results)).toBe(false)
  })
})
