import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Footer from './Footer'

describe('Footer', () => {
  it('links the developer name and Instagram icon together', () => {
    render(<Footer />)

    const link = screen.getByRole('link', {
      name: 'Visit gitpush_with.lokesh on Instagram',
    })

    expect(link).toHaveAttribute(
      'href',
      'https://www.instagram.com/gitpush_with.lokesh/',
    )
    expect(link).toHaveTextContent('gitpush_with.lokesh')
    expect(link.querySelector('svg')).toBeInTheDocument()
  })
})
