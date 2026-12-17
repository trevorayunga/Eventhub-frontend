import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ProtectedRoute from '../components/ProtectedRoute'
import useCurrentUser from '../hooks/useCurrentUser'

vi.mock('../hooks/useCurrentUser', () => ({ default: vi.fn() }))

function renderSecret(roles) {
  return render(
    <MemoryRouter initialEntries={['/secret']}>
      <Routes>
        <Route path="/" element={<p>home page</p>} />
        <Route path="/login" element={<p>login page</p>} />
        <Route
          path="/secret"
          element={
            <ProtectedRoute roles={roles}>
              <p>secret page</p>
            </ProtectedRoute>
          }
        />
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => vi.resetAllMocks())

describe('ProtectedRoute', () => {
  it('shows a loading message while auth loads', () => {
    useCurrentUser.mockReturnValue({ loading: true, user: null })
    renderSecret()
    expect(screen.getByText('Loading...')).toBeInTheDocument()
  })

  it('redirects guests to login', () => {
    useCurrentUser.mockReturnValue({ loading: false, user: null })
    renderSecret()
    expect(screen.getByText('login page')).toBeInTheDocument()
  })

  it('shows the page to signed-in users', () => {
    useCurrentUser.mockReturnValue({ loading: false, user: { role: 'user' } })
    renderSecret()
    expect(screen.getByText('secret page')).toBeInTheDocument()
  })

  it('blocks users without the required role', () => {
    useCurrentUser.mockReturnValue({ loading: false, user: { role: 'user' } })
    renderSecret(['organizer'])
    expect(screen.getByText('home page')).toBeInTheDocument()
  })

  it('allows users with the required role', () => {
    useCurrentUser.mockReturnValue({ loading: false, user: { role: 'organizer' } })
    renderSecret(['organizer'])
    expect(screen.getByText('secret page')).toBeInTheDocument()
  })
})