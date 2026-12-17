import { describe, expect, it, vi } from 'vitest'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth'
import {
  loginWithEmail,
  loginWithGoogle,
  logout,
  registerWithEmail,
} from '../api/firebaseAuth'

vi.mock('../firebase', () => ({ auth: { name: 'auth' } }))
vi.mock('firebase/auth', () => ({
  createUserWithEmailAndPassword: vi.fn().mockResolvedValue('created'),
  signInWithEmailAndPassword: vi.fn().mockResolvedValue('signed-in'),
  signInWithPopup: vi.fn().mockResolvedValue('popup'),
  GoogleAuthProvider: class {},
  signOut: vi.fn().mockResolvedValue(undefined),
}))

describe('firebaseAuth wrappers', () => {
  it('registers with email', async () => {
    expect(await registerWithEmail('a@b.com', 'pw')).toBe('created')
    expect(createUserWithEmailAndPassword).toHaveBeenCalledWith({ name: 'auth' }, 'a@b.com', 'pw')
  })

  it('logs in with email', async () => {
    expect(await loginWithEmail('a@b.com', 'pw')).toBe('signed-in')
    expect(signInWithEmailAndPassword).toHaveBeenCalledWith({ name: 'auth' }, 'a@b.com', 'pw')
  })

  it('logs in with Google', async () => {
    expect(await loginWithGoogle()).toBe('popup')
    expect(signInWithPopup).toHaveBeenCalled()
  })

  it('logs out', async () => {
    await logout()
    expect(signOut).toHaveBeenCalledWith({ name: 'auth' })
  })
})