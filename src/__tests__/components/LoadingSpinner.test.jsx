import { describe, test, expect } from 'vitest'
import { render } from '@testing-library/react'
import LoadingSpinner from '../../components/LoadingSpinner'

describe('LoadingSpinner', () => {
  test('should render spinner element', () => {
    const { container } = render(<LoadingSpinner />)
    const spinner = container.querySelector('.animate-spin')
    expect(spinner).toBeInTheDocument()
  })

  test('should render with default medium size', () => {
    const { container } = render(<LoadingSpinner />)
    const spinner = container.querySelector('.w-10')
    expect(spinner).toBeInTheDocument()
  })

  test('should render with small size when specified', () => {
    const { container } = render(<LoadingSpinner size="sm" />)
    const spinner = container.querySelector('.w-5')
    expect(spinner).toBeInTheDocument()
  })

  test('should render with large size when specified', () => {
    const { container } = render(<LoadingSpinner size="lg" />)
    const spinner = container.querySelector('.w-14')
    expect(spinner).toBeInTheDocument()
  })

  test('should apply custom className', () => {
    const { container } = render(<LoadingSpinner className="my-custom-class" />)
    const wrapper = container.firstChild
    expect(wrapper).toHaveClass('my-custom-class')
  })

  test('should render without crashing', () => {
    expect(() => render(<LoadingSpinner />)).not.toThrow()
  })

  test('should have correct border styling for spinner effect', () => {
    const { container } = render(<LoadingSpinner />)
    const spinner = container.querySelector('.rounded-full')
    expect(spinner).toBeInTheDocument()
  })

  test('should be centered by default', () => {
    const { container } = render(<LoadingSpinner />)
    const wrapper = container.firstChild
    expect(wrapper).toHaveClass('flex')
    expect(wrapper).toHaveClass('justify-center')
    expect(wrapper).toHaveClass('items-center')
  })
})
