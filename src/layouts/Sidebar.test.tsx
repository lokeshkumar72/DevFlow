import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import Sidebar from './Sidebar'

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({
    user: {
      name: 'Lokesh Kumar Singh',
    },
    logout: vi.fn(),
  }),
}))

describe('Sidebar', () => {
  it('shows the sidebar when opened', () => {
    render(
      <MemoryRouter>
        <Sidebar isOpen={true} onClose={vi.fn()} />
      </MemoryRouter>,
    )

    expect(screen.getByText('DevFlow')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Close menu' })).toHaveLength(2)
  })

  it('calls onClose when the close button is clicked', () => {
    const onClose = vi.fn()

    render(
      <MemoryRouter>
        <Sidebar isOpen={true} onClose={onClose} />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getAllByRole('button', { name: 'Close menu' })[0])

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onClose when a navigation link is clicked', () => {
    const onClose = vi.fn()

    render(
      <MemoryRouter>
        <Sidebar isOpen={true} onClose={onClose} />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('link', { name: /my tasks/i }))

    expect(onClose).toHaveBeenCalledTimes(1)
  })
})

