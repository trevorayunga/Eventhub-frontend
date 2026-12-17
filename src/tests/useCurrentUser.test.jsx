import { renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthContext } from '../context/AuthContext'
import useCurrentUser from '../hooks/useCurrentUser'
import client from '../api/client'

vi.mock('../firebase', () => ({
  auth: { authStateReady: () => Promise.resolve() },
}))
vi.mock('../api/client', () => ({ default: { get: vi.fn() } }))

beforeEach(() => vi.resetAllMocks())

describe('useCurrentUser', () => {
  it('reads the user from AuthContext when there is a provider', () => {
    const wrapper = ({ children }) => (
      <AuthContext.Provider value={{ user: { role: 'admin' }, loading: false }}>
        {children}
      </AuthContext.Provider>
    )
    const { result } = renderHook(() => useCurrentUser(), { wrapper })
    expect(result.current).toEqual({ user: { role: 'admin' }, loading: false })
    expect(client.get).not.toHaveBeenCalled()
  })

  it('asks the backend when there is no provider', async () => {
    client.get.mockResolvedValue({ data: { role: 'user' } })
    const { result } = renderHook(() => useCurrentUser())
    await waitFor(() => expect(result.current.user).toEqual({ role: 'user' }))
    expect(result.current.loading).toBe(false)
    expect(client.get).toHaveBeenCalledWith('/auth/me')
  })

  it('returns null when the backend says not logged in', async () => {
    client.get.mockRejectedValue(new Error('401'))
    const { result } = renderHook(() => useCurrentUser())
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.user).toBeNull()
  })
})