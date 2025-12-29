import { describe, test, expect, vi, beforeEach } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/react'
import SearchPanel from '../../components/SearchPanel'

// Mock the cloud functions service
vi.mock('../../services/cloudFunctions', () => ({
  searchMedia: vi.fn(),
  getPosterUrl: vi.fn((path, size) => path ? `https://image.tmdb.org/t/p/${size || 'w342'}${path}` : null),
}))

import { searchMedia } from '../../services/cloudFunctions'

describe('SearchPanel', () => {
  const defaultProps = {
    projectA: null,
    projectB: null,
    onProjectAChange: vi.fn(),
    onProjectBChange: vi.fn(),
    onCompare: vi.fn(),
    isLoading: false,
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  test('should render two search input fields', () => {
    const { getAllByPlaceholderText } = render(<SearchPanel {...defaultProps} />)
    const inputs = getAllByPlaceholderText(/search film or television/i)
    expect(inputs).toHaveLength(2)
  })

  test('should render Project A and Project B labels', () => {
    const { getByText } = render(<SearchPanel {...defaultProps} />)
    expect(getByText('Project A')).toBeInTheDocument()
    expect(getByText('Project B')).toBeInTheDocument()
  })

  test('should render Reveal Connections button', () => {
    const { getByRole } = render(<SearchPanel {...defaultProps} />)
    expect(getByRole('button', { name: /reveal connections/i })).toBeInTheDocument()
  })

  test('should render Clear button', () => {
    const { getByText } = render(<SearchPanel {...defaultProps} />)
    expect(getByText('Clear')).toBeInTheDocument()
  })

  test('should disable Reveal Connections button if projectA is null', () => {
    const { getByRole } = render(
      <SearchPanel {...defaultProps} projectA={null} projectB={{ id: 1, title: 'Test' }} />
    )
    const compareBtn = getByRole('button', { name: /reveal connections/i })
    expect(compareBtn).toBeDisabled()
  })

  test('should disable Reveal Connections button if projectB is null', () => {
    const { getByRole } = render(
      <SearchPanel {...defaultProps} projectA={{ id: 1, title: 'Test' }} projectB={null} />
    )
    const compareBtn = getByRole('button', { name: /reveal connections/i })
    expect(compareBtn).toBeDisabled()
  })

  test('should disable Reveal Connections button if both projects are null', () => {
    const { getByRole } = render(<SearchPanel {...defaultProps} />)
    const compareBtn = getByRole('button', { name: /reveal connections/i })
    expect(compareBtn).toBeDisabled()
  })

  test('should enable Reveal Connections button when both projects are selected', () => {
    const { getByRole } = render(
      <SearchPanel
        {...defaultProps}
        projectA={{ id: 1, title: 'Project A' }}
        projectB={{ id: 2, title: 'Project B' }}
      />
    )
    const compareBtn = getByRole('button', { name: /reveal connections/i })
    expect(compareBtn).not.toBeDisabled()
  })

  test('should call onCompare when Reveal Connections button is clicked', () => {
    const onCompare = vi.fn()
    const { getByRole } = render(
      <SearchPanel
        {...defaultProps}
        projectA={{ id: 1, title: 'Project A' }}
        projectB={{ id: 2, title: 'Project B' }}
        onCompare={onCompare}
      />
    )
    fireEvent.click(getByRole('button', { name: /reveal connections/i }))
    expect(onCompare).toHaveBeenCalledTimes(1)
  })

  test('should call onProjectAChange and onProjectBChange with null when Clear is clicked', () => {
    const onProjectAChange = vi.fn()
    const onProjectBChange = vi.fn()
    const { getByText } = render(
      <SearchPanel
        {...defaultProps}
        projectA={{ id: 1, title: 'Project A' }}
        projectB={{ id: 2, title: 'Project B' }}
        onProjectAChange={onProjectAChange}
        onProjectBChange={onProjectBChange}
      />
    )
    fireEvent.click(getByText('Clear'))
    expect(onProjectAChange).toHaveBeenCalledWith(null)
    expect(onProjectBChange).toHaveBeenCalledWith(null)
  })

  test('should show "Searching..." text when isLoading is true', () => {
    const { getByRole } = render(
      <SearchPanel
        {...defaultProps}
        projectA={{ id: 1, title: 'Project A' }}
        projectB={{ id: 2, title: 'Project B' }}
        isLoading={true}
      />
    )
    expect(getByRole('button', { name: /searching/i })).toBeInTheDocument()
  })

  test('should disable button when isLoading is true', () => {
    const { getByRole } = render(
      <SearchPanel
        {...defaultProps}
        projectA={{ id: 1, title: 'Project A' }}
        projectB={{ id: 2, title: 'Project B' }}
        isLoading={true}
      />
    )
    const compareBtn = getByRole('button', { name: /searching/i })
    expect(compareBtn).toBeDisabled()
  })

  test('should display selected project cards when projects are selected', () => {
    const { getByText } = render(
      <SearchPanel
        {...defaultProps}
        projectA={{ id: 1, title: 'Lost', type: 'tv', posterPath: null }}
        projectB={{ id: 2, title: 'The Leftovers', type: 'tv', posterPath: null }}
      />
    )
    expect(getByText('Lost')).toBeInTheDocument()
    expect(getByText('The Leftovers')).toBeInTheDocument()
  })

  test('should show clear button on project cards', () => {
    const { getAllByRole } = render(
      <SearchPanel
        {...defaultProps}
        projectA={{ id: 1, title: 'Lost', type: 'tv', posterPath: null }}
        projectB={{ id: 2, title: 'The Leftovers', type: 'tv', posterPath: null }}
      />
    )
    // There should be clear buttons on each project card
    const clearButtons = getAllByRole('button', { name: /clear selection/i })
    expect(clearButtons.length).toBeGreaterThanOrEqual(2)
  })

  test('should update input value when user types', () => {
    const { getAllByPlaceholderText } = render(<SearchPanel {...defaultProps} />)
    const inputs = getAllByPlaceholderText(/search film or television/i)

    fireEvent.change(inputs[0], { target: { value: 'Breaking Bad' } })
    expect(inputs[0].value).toBe('Breaking Bad')
  })

  test('should call searchMedia when user types in search input', async () => {
    searchMedia.mockResolvedValue([
      { id: 1, title: 'Breaking Bad', type: 'tv', posterPath: null }
    ])

    const { getAllByPlaceholderText } = render(<SearchPanel {...defaultProps} />)
    const inputs = getAllByPlaceholderText(/search film or television/i)

    fireEvent.change(inputs[0], { target: { value: 'Breaking Bad' } })

    // Wait for debounce
    await waitFor(() => {
      expect(searchMedia).toHaveBeenCalledWith('Breaking Bad')
    }, { timeout: 500 })
  })

  test('should not call searchMedia for queries shorter than 2 characters', async () => {
    const { getAllByPlaceholderText } = render(<SearchPanel {...defaultProps} />)
    const inputs = getAllByPlaceholderText(/search film or television/i)

    fireEvent.change(inputs[0], { target: { value: 'B' } })

    // Wait a bit to ensure no call is made
    await new Promise(resolve => setTimeout(resolve, 400))
    expect(searchMedia).not.toHaveBeenCalled()
  })
})
