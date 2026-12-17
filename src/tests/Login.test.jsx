import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Login from '../pages/Login'
import { loginWithEmail, loginWithGoogle } from '../api/firebaseAuth'

vi.mock('../api/firebaseAuth', () => ({
  loginWithEmail: vi.fn(),
  loginWithGoogle: vi.fn(),
}))

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/" element={<p>home page</p>} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </MemoryRouter>,
  )
}

async function fillAndSubmit() {
  await userEvent.type(screen.getByLabelText('Email'), 'a@b.com')
  await userEvent.type(screen.getByLabelText('Password'), 'secret1')
  await userEvent.click(screen.getByRole('button', { name: 'Login' }))
}

beforeEach(() => vi.resetAllMocks())

describe('Login page', () => {
  it('logs in with email and goes home', async () => {
    loginWithEmail.mockResolvedValue({})
    renderLogin()
    await fillAndSubmit()
    expect(loginWithEmail).toHaveBeenCalledWith('a@b.com', 'secret1')
    expect(await screen.findByText('home page')).toBeInTheDocument()
  })

  it('shows a friendly error on failure', async () => {
    loginWithEmail.mockRejectedValue({ code: 'auth/invalid-credential' })
    renderLogin()
    await fillAndSubmit()
    expect(await screen.findByRole('alert')).toHaveTextContent('Incorrect email or password.')
  })

  it('logs in with Google', async () => {
    loginWithGoogle.mockResolvedValue({})
    renderLogin()
    await userEvent.click(screen.getByRole('button', { name: 'Continue with Google' }))
    expect(loginWithGoogle).toHaveBeenCalled()
    expect(await screen.findByText('home page')).toBeInTheDocument()
  })
})