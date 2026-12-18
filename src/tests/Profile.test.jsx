import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import Profile from '../pages/Profile'
import useAuth from '../hooks/useAuth'
import { updateMe } from '../api/auth'

vi.mock('../hooks/useAuth', () => ({ default: vi.fn() }))
vi.mock('../api/auth', () => ({ updateMe: vi.fn() }))

const setUser = vi.fn()
const logout = vi.fn()

beforeEach(() => {
  vi.resetAllMocks()
  useAuth.mockReturnValue({
    user: { email: 'a@b.com', name: 'Old Name', role: 'user' },
    setUser,
    logout,
  })
})

async function changeNameAndSave() {
  const field = screen.getByLabelText('Name')
  await userEvent.clear(field)
  await userEvent.type(field, 'New Name')
  await userEvent.click(screen.getByRole('button', { name: 'Save' }))
}

describe('Profile page', () => {
  it('shows the account details', () => {
    render(<Profile />)
    expect(screen.getByText('a@b.com')).toBeInTheDocument()
    expect(screen.getByText('Role: user')).toBeInTheDocument()
  })

  it('saves a new name', async () => {
    updateMe.mockResolvedValue({ name: 'New Name' })
    render(<Profile />)
    await changeNameAndSave()
    expect(updateMe).toHaveBeenCalledWith('New Name')
    expect(setUser).toHaveBeenCalledWith({ name: 'New Name' })
    expect(await screen.findByText('Saved.')).toBeInTheDocument()
  })

  it('shows an error when saving fails', async () => {
    updateMe.mockRejectedValue(new Error('nope'))
    render(<Profile />)
    await changeNameAndSave()
    expect(await screen.findByText('Could not save. Please try again.')).toBeInTheDocument()
  })

  it('logs out', async () => {
    render(<Profile />)
    await userEvent.click(screen.getByRole('button', { name: 'Logout' }))
    expect(logout).toHaveBeenCalled()
  })
})