import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { updateProfile } from 'firebase/auth'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Register from '../pages/Register'
import useAuth from '../hooks/useAuth'
import { registerWithEmail, loginWithGoogle } from '../api/firebaseAuth'
import { syncUser, updateMe } from '../api/auth'

vi.mock('firebase/auth', () => ({ updateProfile: vi.fn() }))
vi.mock('../hooks/useAuth', () => ({ default: vi.fn() }))
vi.mock('../api/firebaseAuth', () => ({
  registerWithEmail: vi.fn(),
  loginWithGoogle: vi.fn(),
}))
vi.mock('../api/auth', () => ({ syncUser: vi.fn(), updateMe: vi.fn() }))

const setUser = vi.fn()

function renderRegister() {
  return render(
    <MemoryRouter initialEntries={['/register']}>
      <Routes>
        <Route path="/" element={<p>home page</p>} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </MemoryRouter>,
  )
}

async function fillAndSubmit() {
  await userEvent.type(screen.getByLabelText('Name'), 'Jane')
  await userEvent.type(screen.getByLabelText('Email'), 'jane@b.com')
  await userEvent.type(screen.getByLabelText('Password'), 'secret1')
  await userEvent.click(screen.getByRole('button', { name: 'Register' }))
}

beforeEach(() => {
  vi.resetAllMocks()
  useAuth.mockReturnValue({ setUser })
})

describe('Register page', () => {
  it('registers, saves the name and goes home', async () => {
    const fbUser = { uid: 'u1' }
    registerWithEmail.mockResolvedValue({ user: fbUser })
    updateProfile.mockResolvedValue()
    syncUser.mockResolvedValue({})
    updateMe.mockResolvedValue({ name: 'Jane', email: 'jane@b.com' })

    renderRegister()
    await fillAndSubmit()

    expect(registerWithEmail).toHaveBeenCalledWith('jane@b.com', 'secret1')
    expect(updateProfile).toHaveBeenCalledWith(fbUser, { displayName: 'Jane' })
    expect(updateMe).toHaveBeenCalledWith('Jane')
    expect(setUser).toHaveBeenCalledWith({ name: 'Jane', email: 'jane@b.com' })
    expect(await screen.findByText('home page')).toBeInTheDocument()
  })

  it('shows an error when the email is taken', async () => {
    registerWithEmail.mockRejectedValue({ code: 'auth/email-already-in-use' })
    renderRegister()
    await fillAndSubmit()
    expect(await screen.findByRole('alert')).toHaveTextContent('That email is already registered.')
  })

  it('signs up with Google', async () => {
    loginWithGoogle.mockResolvedValue({})
    renderRegister()
    await userEvent.click(screen.getByRole('button', { name: 'Sign up with Google' }))
    expect(loginWithGoogle).toHaveBeenCalled()
    expect(await screen.findByText('home page')).toBeInTheDocument()
  })
})