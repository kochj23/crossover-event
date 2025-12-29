import { describe, test, expect, vi } from 'vitest'
import { render, fireEvent } from '@testing-library/react'
import ErrorMessage from '../../components/ErrorMessage'

describe('ErrorMessage', () => {
  test('should display error message text', () => {
    const { getByText } = render(
      <ErrorMessage message="Test error message" />
    )
    expect(getByText('Test error message')).toBeInTheDocument()
  })

  test('should call onRetry when retry button clicked', () => {
    const mockRetry = vi.fn()
    const { getByRole } = render(
      <ErrorMessage message="Error" onRetry={mockRetry} />
    )
    fireEvent.click(getByRole('button', { name: /try again/i }))
    expect(mockRetry).toHaveBeenCalledTimes(1)
  })

  test('should call onDismiss when dismiss button clicked', () => {
    const mockDismiss = vi.fn()
    const { getByRole } = render(
      <ErrorMessage message="Error" onDismiss={mockDismiss} />
    )
    fireEvent.click(getByRole('button', { name: /dismiss/i }))
    expect(mockDismiss).toHaveBeenCalledTimes(1)
  })

  test('should not show retry button if onRetry not provided', () => {
    const { queryByRole } = render(
      <ErrorMessage message="Error" />
    )
    expect(queryByRole('button', { name: /try again/i })).not.toBeInTheDocument()
  })

  test('should not show dismiss button if onDismiss not provided', () => {
    const { queryByRole } = render(
      <ErrorMessage message="Error" />
    )
    expect(queryByRole('button', { name: /dismiss/i })).not.toBeInTheDocument()
  })

  test('should render error component with correct structure', () => {
    const { container } = render(
      <ErrorMessage message="Error" />
    )
    // Check that the error container exists
    expect(container.firstChild).toBeInTheDocument()
    expect(container.firstChild).toHaveClass('p-4')
  })

  test('should render with warning type', () => {
    const { container } = render(
      <ErrorMessage message="Warning" type="warning" />
    )
    expect(container.firstChild).toBeInTheDocument()
  })

  test('should render with info type', () => {
    const { container } = render(
      <ErrorMessage message="Info" type="info" />
    )
    expect(container.firstChild).toBeInTheDocument()
  })

  test('should show both retry and dismiss buttons when both handlers provided', () => {
    const mockRetry = vi.fn()
    const mockDismiss = vi.fn()
    const { getByRole } = render(
      <ErrorMessage
        message="Error"
        onRetry={mockRetry}
        onDismiss={mockDismiss}
      />
    )
    expect(getByRole('button', { name: /try again/i })).toBeInTheDocument()
    expect(getByRole('button', { name: /dismiss/i })).toBeInTheDocument()
  })

  test('should render without crashing with only message', () => {
    expect(() => render(<ErrorMessage message="Test" />)).not.toThrow()
  })

  test('should have appropriate styling for visibility', () => {
    const { container } = render(
      <ErrorMessage message="Error" />
    )
    const errorBox = container.firstChild
    expect(errorBox).toHaveClass('p-4')
    expect(errorBox).toHaveClass('rounded')
  })
})
