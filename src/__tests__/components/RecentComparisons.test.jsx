import { describe, test, expect, vi, beforeEach } from 'vitest'
import { render, waitFor, fireEvent } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import RecentComparisons from '../../components/RecentComparisons'

// Mock the services
vi.mock('../../services/recentComparisons', () => ({
  getRecentComparisons: vi.fn(),
  formatRelativeTime: vi.fn((timestamp) => '2 hours ago'),
}))

vi.mock('../../services/cloudFunctions', () => ({
  getPosterUrl: vi.fn((path, size) => path ? `https://image.tmdb.org/t/p/${size || 'w92'}${path}` : null),
}))

import { getRecentComparisons } from '../../services/recentComparisons'

const mockComparisons = [
  {
    id: 'comparison-1',
    projectA: {
      id: 238,
      title: 'The Godfather',
      posterPath: '/poster-a.jpg',
      mediaType: 'movie',
      year: '1972',
    },
    projectB: {
      id: 769,
      title: 'Goodfellas',
      posterPath: '/poster-b.jpg',
      mediaType: 'movie',
      year: '1990',
    },
    connectionCount: 12,
    timestamp: '2024-12-29T10:00:00Z',
  },
  {
    id: 'comparison-2',
    projectA: {
      id: 155,
      title: 'The Dark Knight',
      posterPath: '/poster-c.jpg',
      mediaType: 'movie',
      year: '2008',
    },
    projectB: {
      id: 475557,
      title: 'Joker',
      posterPath: null,
      mediaType: 'movie',
      year: '2019',
    },
    connectionCount: 8,
    timestamp: '2024-12-29T08:00:00Z',
  },
]

// Helper to render with router
function renderWithRouter(component) {
  return render(
    <BrowserRouter>
      {component}
    </BrowserRouter>
  )
}

describe('RecentComparisons', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  test('should show loading state initially', () => {
    getRecentComparisons.mockImplementation(() => new Promise(() => {})) // Never resolves

    const { getByText } = renderWithRouter(<RecentComparisons />)

    expect(getByText('Loading recent comparisons...')).toBeInTheDocument()
  })

  test('should render comparisons when data is loaded', async () => {
    getRecentComparisons.mockResolvedValue(mockComparisons)

    const { getByText } = renderWithRouter(<RecentComparisons />)

    await waitFor(() => {
      expect(getByText('The Godfather')).toBeInTheDocument()
      expect(getByText('Goodfellas')).toBeInTheDocument()
      expect(getByText('The Dark Knight')).toBeInTheDocument()
      expect(getByText('Joker')).toBeInTheDocument()
    })
  })

  test('should display section title', async () => {
    getRecentComparisons.mockResolvedValue(mockComparisons)

    const { getByText } = renderWithRouter(<RecentComparisons />)

    await waitFor(() => {
      expect(getByText('Recent Comparisons')).toBeInTheDocument()
    })
  })

  test('should display connection counts', async () => {
    getRecentComparisons.mockResolvedValue(mockComparisons)

    const { getByText } = renderWithRouter(<RecentComparisons />)

    await waitFor(() => {
      expect(getByText('12 connections')).toBeInTheDocument()
      expect(getByText('8 connections')).toBeInTheDocument()
    })
  })

  test('should display rank numbers', async () => {
    getRecentComparisons.mockResolvedValue(mockComparisons)

    const { getByText } = renderWithRouter(<RecentComparisons />)

    await waitFor(() => {
      expect(getByText('1')).toBeInTheDocument()
      expect(getByText('2')).toBeInTheDocument()
    })
  })

  test('should display relative timestamps', async () => {
    getRecentComparisons.mockResolvedValue(mockComparisons)

    const { getAllByText } = renderWithRouter(<RecentComparisons />)

    await waitFor(() => {
      const timestamps = getAllByText('2 hours ago')
      expect(timestamps.length).toBeGreaterThan(0)
    })
  })

  test('should not render anything when there are no comparisons', async () => {
    getRecentComparisons.mockResolvedValue([])

    const { container } = renderWithRouter(<RecentComparisons />)

    await waitFor(() => {
      // The section should not be rendered at all
      expect(container.querySelector('section')).toBeNull()
    })
  })

  test('should show error state when fetch fails', async () => {
    getRecentComparisons.mockRejectedValue(new Error('Network error'))

    const { getByText } = renderWithRouter(<RecentComparisons />)

    await waitFor(() => {
      expect(getByText('Unable to load recent comparisons')).toBeInTheDocument()
    })
  })

  test('should render poster images when available', async () => {
    getRecentComparisons.mockResolvedValue(mockComparisons)

    const { container } = renderWithRouter(<RecentComparisons />)

    await waitFor(() => {
      const images = container.querySelectorAll('img')
      expect(images.length).toBeGreaterThan(0)
    })
  })

  test('should render placeholder when poster is missing', async () => {
    getRecentComparisons.mockResolvedValue([
      {
        ...mockComparisons[1],
        projectA: { ...mockComparisons[1].projectA, posterPath: null },
      },
    ])

    const { container } = renderWithRouter(<RecentComparisons />)

    await waitFor(() => {
      // Check for placeholder icon (svg) when no poster
      const svgs = container.querySelectorAll('svg')
      expect(svgs.length).toBeGreaterThan(0)
    })
  })

  test('should display singular connection for count of 1', async () => {
    getRecentComparisons.mockResolvedValue([
      {
        ...mockComparisons[0],
        connectionCount: 1,
      },
    ])

    const { getByText } = renderWithRouter(<RecentComparisons />)

    await waitFor(() => {
      expect(getByText('1 connection')).toBeInTheDocument()
    })
  })

  test('comparison items should be clickable buttons', async () => {
    getRecentComparisons.mockResolvedValue(mockComparisons)

    const { container } = renderWithRouter(<RecentComparisons />)

    await waitFor(() => {
      const buttons = container.querySelectorAll('button.recent-item')
      expect(buttons.length).toBe(2)
    })
  })

  test('should display vs separator between titles', async () => {
    getRecentComparisons.mockResolvedValue(mockComparisons)

    const { getAllByText } = renderWithRouter(<RecentComparisons />)

    await waitFor(() => {
      const vsSeparators = getAllByText('vs')
      expect(vsSeparators.length).toBe(2)
    })
  })
})
