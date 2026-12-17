import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Navbar from '../components/Navbar'
import useAuth from '../hooks/useAuth'

vi.mock('../hooks/useAuth', () => ({ default: vi.fn() }))

const logout = vi.fn()
const renderNavbar = () =>
  render(
    <MemoryRouter>
      <Navbar />
    </MemoryRouter>,
  )

beforeEach(() => vi.resetAllMocks())

describe('Navbar', () => {
  it('shows Log in and Register to guests', () => {
    useAuth.mockReturnValue({ isAuthenticated: false, role: null, logout })
    renderNavbar()
    expect(screen.getByText('Log in')).toBeInTheDocument()
    expect(screen.getByText('Register')).toBeInTheDocument()
    expect(screen.queryByText('Logout')).not.toBeInTheDocument()
  })

  it('shows Logout to signed-in users and calls it', async () => {
    useAuth.mockReturnValue({ isAuthenticated: true, role: 'user', logout })
    renderNavbar()
    await userEvent.click(screen.getByText('Logout'))
    expect(logout).toHaveBeenCalled()
    expect(screen.queryByText('Admin')).not.toBeInTheDocument()
  })

  it('shows the Admin link only to admins', () => {
    useAuth.mockReturnValue({ isAuthenticated: true, role: 'admin', logout })
    renderNavbar()
    expect(screen.getAllByText('Admin').length).toBeGreaterThan(0)
  })

  it('toggles the mobile menu', async () => {
    useAuth.mockReturnValue({ isAuthenticated: false, role: null, logout })
    renderNavbar()
    await userEvent.click(screen.getByLabelText('Toggle menu'))
    expect(screen.getAllByText('Log in')).toHaveLength(2)
  })
})