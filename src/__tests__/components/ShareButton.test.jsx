import { describe, test, expect, vi, beforeEach } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/react'
import ShareButton from '../../components/ShareButton'

describe('ShareButton', () => {
  const mockUrl = 'https://example.com/comparison/uuid-123'
  const defaultProps = {
    url: mockUrl,
    projectATitle: 'Project A',
    projectBTitle: 'Project B',
  }

  beforeEach(() => {
    vi.clearAllMocks()
    // Reset clipboard mock
    navigator.clipboard.writeText = vi.fn(() => Promise.resolve())
    // Ensure share is not defined by default
    delete navigator.share
  })

  test('should render share button', () => {
    const { getByText } = render(<ShareButton {...defaultProps} />)
    expect(getByText('Share')).toBeInTheDocument()
  })

  test('should render copy link button', () => {
    const { getByText } = render(<ShareButton {...defaultProps} />)
    expect(getByText('Copy Link')).toBeInTheDocument()
  })

  test('should copy URL to clipboard when copy button is clicked', async () => {
    const { getByText } = render(<ShareButton {...defaultProps} />)

    fireEvent.click(getByText('Copy Link'))

    await waitFor(() => {
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(mockUrl)
    })
  })

  test('should show "Copied!" message after successful copy', async () => {
    const { getByText } = render(<ShareButton {...defaultProps} />)

    fireEvent.click(getByText('Copy Link'))

    await waitFor(() => {
      expect(getByText('Copied!')).toBeInTheDocument()
    })
  })

  test('should handle clipboard errors gracefully', async () => {
    navigator.clipboard.writeText = vi.fn(() => Promise.reject(new Error('Copy failed')))

    const { getByText } = render(<ShareButton {...defaultProps} />)

    fireEvent.click(getByText('Copy Link'))

    await waitFor(() => {
      expect(getByText('Unable to copy')).toBeInTheDocument()
    })
  })

  test('should render with two buttons', () => {
    const { container } = render(<ShareButton {...defaultProps} />)
    const buttons = container.querySelectorAll('button')
    expect(buttons.length).toBe(2)
  })

  test('should have correct button text', () => {
    const { getByText } = render(<ShareButton {...defaultProps} />)
    expect(getByText('Share')).toBeInTheDocument()
    expect(getByText('Copy Link')).toBeInTheDocument()
  })

  test('should call clipboard API with correct URL', async () => {
    const customUrl = 'https://custom.url/test'
    const { getByText } = render(<ShareButton {...defaultProps} url={customUrl} />)

    fireEvent.click(getByText('Copy Link'))

    await waitFor(() => {
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(customUrl)
    })
  })
})
