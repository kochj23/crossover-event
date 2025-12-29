import { describe, test, expect, vi } from 'vitest'
import { render } from '@testing-library/react'
import ResultsPanel from '../../components/ResultsPanel'

// Mock the cloud functions service
vi.mock('../../services/cloudFunctions', () => ({
  getProfileUrl: vi.fn((path, size) => path ? `https://image.tmdb.org/t/p/${size || 'w185'}${path}` : null),
}))

describe('ResultsPanel', () => {
  const mockResults = {
    cast: [
      {
        id: 1,
        name: 'Actor One',
        roleA: 'Character A',
        roleB: 'Character B',
        profilePath: '/actor1.jpg',
        projectATitle: 'Project A',
        projectBTitle: 'Project B',
        category: 'cast',
      },
    ],
    crew: [],
    directors: [],
    writers: [],
  }

  const mockProjectA = { id: 1, title: 'Project A', type: 'tv' }
  const mockProjectB = { id: 2, title: 'Project B', type: 'tv' }

  test('should return null if results is null', () => {
    const { container } = render(
      <ResultsPanel results={null} projectA={mockProjectA} projectB={mockProjectB} />
    )
    expect(container.firstChild).toBeNull()
  })

  test('should display "Shared Cast & Crew" heading', () => {
    const { getByText } = render(
      <ResultsPanel results={mockResults} projectA={mockProjectA} projectB={mockProjectB} />
    )
    expect(getByText(/shared cast & crew/i)).toBeInTheDocument()
  })

  test('should display total connection count', () => {
    const { getByText } = render(
      <ResultsPanel results={mockResults} projectA={mockProjectA} projectB={mockProjectB} />
    )
    expect(getByText(/1 connection/i)).toBeInTheDocument()
  })

  test('should display cast members when present', () => {
    const { getByText } = render(
      <ResultsPanel results={mockResults} projectA={mockProjectA} projectB={mockProjectB} />
    )
    expect(getByText('Cast Members')).toBeInTheDocument()
    expect(getByText('Actor One')).toBeInTheDocument()
  })

  test('should display roles for each project', () => {
    const { getByText } = render(
      <ResultsPanel results={mockResults} projectA={mockProjectA} projectB={mockProjectB} />
    )
    expect(getByText(/Character A/)).toBeInTheDocument()
    expect(getByText(/Character B/)).toBeInTheDocument()
  })

  test('should display directors section when directors are present', () => {
    const resultsWithDirectors = {
      ...mockResults,
      directors: [
        {
          id: 2,
          name: 'Director One',
          roleA: 'Director',
          roleB: 'Director',
          profilePath: null,
          projectATitle: 'Project A',
          projectBTitle: 'Project B',
          category: 'director',
        },
      ],
    }
    const { getByText } = render(
      <ResultsPanel results={resultsWithDirectors} projectA={mockProjectA} projectB={mockProjectB} />
    )
    expect(getByText('Directors')).toBeInTheDocument()
    expect(getByText('Director One')).toBeInTheDocument()
  })

  test('should display writers section when writers are present', () => {
    const resultsWithWriters = {
      ...mockResults,
      writers: [
        {
          id: 3,
          name: 'Writer One',
          roleA: 'Screenplay',
          roleB: 'Writer',
          profilePath: null,
          projectATitle: 'Project A',
          projectBTitle: 'Project B',
          category: 'writer',
        },
      ],
    }
    const { getByText } = render(
      <ResultsPanel results={resultsWithWriters} projectA={mockProjectA} projectB={mockProjectB} />
    )
    expect(getByText('Writers')).toBeInTheDocument()
    expect(getByText('Writer One')).toBeInTheDocument()
  })

  test('should display crew section when crew are present', () => {
    const resultsWithCrew = {
      ...mockResults,
      crew: [
        {
          id: 4,
          name: 'Crew Member',
          roleA: 'Composer',
          roleB: 'Composer',
          profilePath: null,
          projectATitle: 'Project A',
          projectBTitle: 'Project B',
          category: 'crew',
        },
      ],
    }
    const { getByText } = render(
      <ResultsPanel results={resultsWithCrew} projectA={mockProjectA} projectB={mockProjectB} />
    )
    expect(getByText('Production & Crew')).toBeInTheDocument()
    expect(getByText('Crew Member')).toBeInTheDocument()
  })

  test('should show "No shared cast or crew found" when all categories are empty', () => {
    const emptyResults = {
      cast: [],
      crew: [],
      directors: [],
      writers: [],
    }
    const { getByText } = render(
      <ResultsPanel results={emptyResults} projectA={mockProjectA} projectB={mockProjectB} />
    )
    expect(getByText(/no shared cast or crew found/i)).toBeInTheDocument()
  })

  test('should display project titles in empty state message', () => {
    const emptyResults = {
      cast: [],
      crew: [],
      directors: [],
      writers: [],
    }
    const { getByText } = render(
      <ResultsPanel results={emptyResults} projectA={mockProjectA} projectB={mockProjectB} />
    )
    expect(getByText(/Project A and Project B/)).toBeInTheDocument()
  })

  test('should display category badge for each person', () => {
    const { getByText } = render(
      <ResultsPanel results={mockResults} projectA={mockProjectA} projectB={mockProjectB} />
    )
    expect(getByText('cast')).toBeInTheDocument()
  })

  test('should display category count in section header', () => {
    const { getByText } = render(
      <ResultsPanel results={mockResults} projectA={mockProjectA} projectB={mockProjectB} />
    )
    expect(getByText('(1)')).toBeInTheDocument()
  })

  test('should show placeholder when profile image is missing', () => {
    const resultsWithNoImage = {
      cast: [
        {
          id: 1,
          name: 'No Photo Actor',
          roleA: 'Role A',
          roleB: 'Role B',
          profilePath: null,
          projectATitle: 'Project A',
          projectBTitle: 'Project B',
          category: 'cast',
        },
      ],
      crew: [],
      directors: [],
      writers: [],
    }
    const { getByText } = render(
      <ResultsPanel results={resultsWithNoImage} projectA={mockProjectA} projectB={mockProjectB} />
    )
    // Should show first letter of name as placeholder
    expect(getByText('N')).toBeInTheDocument()
  })

  test('should display multiple connections correctly', () => {
    const resultsWithMultiple = {
      cast: [
        { id: 1, name: 'Actor One', roleA: 'A', roleB: 'B', profilePath: null, projectATitle: 'PA', projectBTitle: 'PB', category: 'cast' },
        { id: 2, name: 'Actor Two', roleA: 'C', roleB: 'D', profilePath: null, projectATitle: 'PA', projectBTitle: 'PB', category: 'cast' },
      ],
      crew: [],
      directors: [
        { id: 3, name: 'Director', roleA: 'Dir', roleB: 'Dir', profilePath: null, projectATitle: 'PA', projectBTitle: 'PB', category: 'director' },
      ],
      writers: [],
    }
    const { getByText } = render(
      <ResultsPanel results={resultsWithMultiple} projectA={mockProjectA} projectB={mockProjectB} />
    )
    expect(getByText(/3 connections/i)).toBeInTheDocument()
  })
})
