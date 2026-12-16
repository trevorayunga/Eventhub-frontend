import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { onAuthStateChanged } from 'firebase/auth'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '../context/AuthContext'
import useAuth from '../hooks/useAuth'
import { syncUser } from '../api/auth'
import { logout } from '../api/firebaseAuth'

vi.mock('../firebase', () => ({ auth: {} }))
vi.mock('firebase/auth', () => ({ onAuthStateChanged: vi.fn() }))
vi.mock('../api/auth', () => ({ syncUser: vi.fn() }))
vi.mock('../api/firebaseAuth', () => ({ logout: vi.fn() }))

function Probe() {
  const { user, loading, isAuthenticated, role, error, logout: doLogout } = useAuth()
  if (loading) return <p>loading</p>
  return (
    <div>
      <p>{isAuthenticated ? `in:${user.email}:${role}` : error || 'out'}</p>
      <button onClick={doLogout}>logout</button>
    </div>
  )
}

const renderProbe = () =>
  render(
    <AuthProvider>
      <Probe />
    </AuthProvider>,
  )

function firebaseUserIs(fbUser) {
  onAuthStateChanged.mockImplementation((_auth, callback) => {
    callback(fbUser)
    return () => {}
  })
}

beforeEach(() => vi.resetAllMocks())

describe('AuthProvider', () => {
  it('loads our user after Firebase signs in', async () => {
    firebaseUserIs({ uid: 'u1' })
    syncUser.mockResolvedValue({ email: 'a@b.com', role: 'organizer' })
    renderProbe()
    expect(await screen.findByText('in:a@b.com:organizer')).toBeInTheDocument()
  })

  it('is signed out when Firebase has no user', async () => {
    firebaseUserIs(null)
    renderProbe()
    expect(await screen.findByText('out')).toBeInTheDocument()
    expect(syncUser).not.toHaveBeenCalled()
  })

  it('shows an error when sync fails', async () => {
    firebaseUserIs({ uid: 'u1' })
    syncUser.mockRejectedValue(new Error('nope'))
    renderProbe()
    expect(await screen.findByText('Could not load your account. Please try again.')).toBeInTheDocument()
  })

  it('logout calls Firebase', async () => {
    firebaseUserIs(null)
    renderProbe()
    await userEvent.click(await screen.findByText('logout'))
    expect(logout).toHaveBeenCalled()
  })

  it('useAuth throws outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<Probe />)).toThrow('useAuth must be used inside AuthProvider')
  })
})