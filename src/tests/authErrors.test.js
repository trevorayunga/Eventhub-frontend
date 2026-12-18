import { describe, expect, it } from 'vitest'
import { authErrorMessage } from '../utils/authErrors'

describe('authErrorMessage', () => {
  it('maps known Firebase codes', () => {
    expect(authErrorMessage({ code: 'auth/invalid-credential' })).toBe('Incorrect email or password.')
    expect(authErrorMessage({ code: 'auth/email-already-in-use' })).toBe('That email is already registered.')
  })

  it('falls back for unknown or missing errors', () => {
    expect(authErrorMessage({ code: 'auth/whatever' })).toBe('Something went wrong. Please try again.')
    expect(authErrorMessage(undefined)).toBe('Something went wrong. Please try again.')
  })
})