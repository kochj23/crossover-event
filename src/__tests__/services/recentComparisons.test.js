import { describe, test, expect, vi, beforeEach } from 'vitest'
import {
  getRecentComparisons,
  saveRecentComparison,
  formatRelativeTime,
} from '../../services/recentComparisons'

// Mock Firebase Firestore
vi.mock('../../services/firebase', () => ({
  db: {},
}))

vi.mock('firebase/firestore', () => ({
  collection: vi.fn(),
  query: vi.fn(),
  orderBy: vi.fn(),
  limit: vi.fn(),
  where: vi.fn(),
  getDocs: vi.fn(),
  addDoc: vi.fn(),
  updateDoc: vi.fn(),
  serverTimestamp: vi.fn(() => 'SERVER_TIMESTAMP'),
}))

import {
  collection,
  query,
  getDocs,
  addDoc,
  updateDoc,
} from 'firebase/firestore'

describe('recentComparisons service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('getRecentComparisons', () => {
    test('should return empty array when no comparisons exist', async () => {
      getDocs.mockResolvedValue({
        docs: [],
      })

      const result = await getRecentComparisons()
      expect(result).toEqual([])
    })

    test('should return formatted comparisons with timestamps', async () => {
      const mockTimestamp = {
        toDate: () => new Date('2024-12-29T10:00:00Z'),
      }

      getDocs.mockResolvedValue({
        docs: [
          {
            id: 'comparison-1',
            data: () => ({
              projectA: { id: 1, title: 'Movie A', mediaType: 'movie' },
              projectB: { id: 2, title: 'Movie B', mediaType: 'movie' },
              connectionCount: 5,
              timestamp: mockTimestamp,
            }),
          },
        ],
      })

      const result = await getRecentComparisons()

      expect(result).toHaveLength(1)
      expect(result[0].id).toBe('comparison-1')
      expect(result[0].projectA.title).toBe('Movie A')
      expect(result[0].projectB.title).toBe('Movie B')
      expect(result[0].connectionCount).toBe(5)
      expect(result[0].timestamp).toBe('2024-12-29T10:00:00.000Z')
    })

    test('should call Firestore with correct query parameters', async () => {
      getDocs.mockResolvedValue({ docs: [] })

      await getRecentComparisons()

      expect(collection).toHaveBeenCalled()
      expect(query).toHaveBeenCalled()
    })
  })

  describe('saveRecentComparison', () => {
    const projectA = {
      id: 238,
      title: 'The Godfather',
      posterPath: '/poster-a.jpg',
      type: 'movie',
      releaseDate: '1972-03-14',
    }

    const projectB = {
      id: 769,
      title: 'Goodfellas',
      posterPath: '/poster-b.jpg',
      type: 'movie',
      releaseDate: '1990-09-12',
    }

    test('should create new comparison when no duplicate exists', async () => {
      // Mock no existing comparison
      getDocs.mockResolvedValue({ empty: true, docs: [] })

      // Mock addDoc to return a doc reference
      addDoc.mockResolvedValue({ id: 'new-comparison-id' })

      const result = await saveRecentComparison(projectA, projectB, 12, 'comparison-uuid-123')

      expect(addDoc).toHaveBeenCalled()
      expect(result.id).toBe('new-comparison-id')
      expect(result.projectA.title).toBe('The Godfather')
      expect(result.projectB.title).toBe('Goodfellas')
      expect(result.connectionCount).toBe(12)
      expect(result.comparisonId).toBe('comparison-uuid-123')
    })

    test('should update existing comparison when duplicate found', async () => {
      // Mock existing comparison found
      const existingDoc = {
        id: 'existing-comparison-id',
        ref: { id: 'existing-comparison-id' },
        data: () => ({
          projectA: { id: 238, title: 'The Godfather', mediaType: 'movie' },
          projectB: { id: 769, title: 'Goodfellas', mediaType: 'movie' },
          connectionCount: 10,
          comparisonKey: 'movie-238_vs_movie-769',
          comparisonId: 'old-comparison-uuid',
        }),
      }

      getDocs.mockResolvedValue({
        empty: false,
        docs: [existingDoc],
      })

      updateDoc.mockResolvedValue(undefined)

      const result = await saveRecentComparison(projectA, projectB, 15, 'new-comparison-uuid')

      expect(updateDoc).toHaveBeenCalled()
      expect(addDoc).not.toHaveBeenCalled()
      expect(result.id).toBe('existing-comparison-id')
      expect(result.connectionCount).toBe(15)
      expect(result.comparisonId).toBe('new-comparison-uuid')
    })

    test('should normalize project data correctly', async () => {
      getDocs.mockResolvedValue({ empty: true, docs: [] })
      addDoc.mockResolvedValue({ id: 'new-id' })

      await saveRecentComparison(projectA, projectB, 5, 'test-comparison-id')

      const addDocCall = addDoc.mock.calls[0][1]

      expect(addDocCall.projectA).toEqual({
        id: 238,
        title: 'The Godfather',
        posterPath: '/poster-a.jpg',
        mediaType: 'movie',
        year: '1972',
      })

      expect(addDocCall.projectB).toEqual({
        id: 769,
        title: 'Goodfellas',
        posterPath: '/poster-b.jpg',
        mediaType: 'movie',
        year: '1990',
      })
    })

    test('should generate consistent comparison key regardless of order', async () => {
      getDocs.mockResolvedValue({ empty: true, docs: [] })
      addDoc.mockResolvedValue({ id: 'new-id' })

      // Call with A, B order
      await saveRecentComparison(projectA, projectB, 5, 'comparison-id-1')
      const keyAB = addDoc.mock.calls[0][1].comparisonKey

      vi.clearAllMocks()
      getDocs.mockResolvedValue({ empty: true, docs: [] })
      addDoc.mockResolvedValue({ id: 'new-id-2' })

      // Call with B, A order
      await saveRecentComparison(projectB, projectA, 5, 'comparison-id-2')
      const keyBA = addDoc.mock.calls[0][1].comparisonKey

      expect(keyAB).toBe(keyBA)
    })
  })

  describe('formatRelativeTime', () => {
    test('should return "Just now" for timestamps within a minute', () => {
      const now = new Date()
      const thirtySecondsAgo = new Date(now - 30 * 1000)

      expect(formatRelativeTime(thirtySecondsAgo.toISOString())).toBe('Just now')
    })

    test('should return minutes ago for timestamps within an hour', () => {
      const now = new Date()
      const fiveMinutesAgo = new Date(now - 5 * 60 * 1000)

      expect(formatRelativeTime(fiveMinutesAgo.toISOString())).toBe('5 minutes ago')
    })

    test('should return singular minute', () => {
      const now = new Date()
      const oneMinuteAgo = new Date(now - 1 * 60 * 1000)

      expect(formatRelativeTime(oneMinuteAgo.toISOString())).toBe('1 minute ago')
    })

    test('should return hours ago for timestamps within a day', () => {
      const now = new Date()
      const threeHoursAgo = new Date(now - 3 * 60 * 60 * 1000)

      expect(formatRelativeTime(threeHoursAgo.toISOString())).toBe('3 hours ago')
    })

    test('should return singular hour', () => {
      const now = new Date()
      const oneHourAgo = new Date(now - 1 * 60 * 60 * 1000)

      expect(formatRelativeTime(oneHourAgo.toISOString())).toBe('1 hour ago')
    })

    test('should return "Yesterday" for timestamps from yesterday', () => {
      const now = new Date()
      const yesterday = new Date(now - 24 * 60 * 60 * 1000)

      expect(formatRelativeTime(yesterday.toISOString())).toBe('Yesterday')
    })

    test('should return days ago for timestamps within a week', () => {
      const now = new Date()
      const threeDaysAgo = new Date(now - 3 * 24 * 60 * 60 * 1000)

      expect(formatRelativeTime(threeDaysAgo.toISOString())).toBe('3 days ago')
    })

    test('should return weeks ago for older timestamps', () => {
      const now = new Date()
      const twoWeeksAgo = new Date(now - 14 * 24 * 60 * 60 * 1000)

      expect(formatRelativeTime(twoWeeksAgo.toISOString())).toBe('2 weeks ago')
    })

    test('should return singular week', () => {
      const now = new Date()
      const oneWeekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000)

      expect(formatRelativeTime(oneWeekAgo.toISOString())).toBe('1 week ago')
    })

    test('should handle Date objects', () => {
      const now = new Date()
      const fiveMinutesAgo = new Date(now - 5 * 60 * 1000)

      expect(formatRelativeTime(fiveMinutesAgo)).toBe('5 minutes ago')
    })

    test('should return empty string for null/undefined timestamps', () => {
      expect(formatRelativeTime(null)).toBe('')
      expect(formatRelativeTime(undefined)).toBe('')
    })
  })
})
