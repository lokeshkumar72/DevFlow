import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import Sidebar from './Sidebar'

const { mockLogout } = vi.hoisted(() => ({
  mockLogout: vi.fn(),
}))

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({
    user: {
      name: 'Lokesh Kumar Singh',
    },
    logout: mockLogout,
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
    expect(screen.queryByRole('link', { name: /ui components/i })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /todos api/i })).not.toBeInTheDocument()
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

  it('navigates to Help & Support when clicked', async () => {
    const onClose = vi.fn()

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route
            path="/dashboard"
            element={<Sidebar isOpen={true} onClose={onClose} />}
          />
          <Route
            path="/help-support"
            element={<p>Help Support page</p>}
          />
        </Routes>
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: /help & support/i }))

    expect(await screen.findByText('Help Support page')).toBeInTheDocument()
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('logs out and redirects to the welcome page', async () => {
    mockLogout.mockResolvedValueOnce(undefined)

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route
            path="/dashboard"
            element={<Sidebar isOpen={true} onClose={vi.fn()} />}
          />
          <Route path="/" element={<p>Welcome page</p>} />
        </Routes>
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: /log out/i }))

    expect(mockLogout).toHaveBeenCalledTimes(1)
    expect(await screen.findByText('Welcome page')).toBeInTheDocument()
  })
})
