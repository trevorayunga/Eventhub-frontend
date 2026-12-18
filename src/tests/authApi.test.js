import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'
import { authHandlers, mockUser } from '../mocks/authHandlers'
import { getMe, syncUser, updateMe } from '../api/auth'
import client from '../api/client'

vi.mock('../firebase', () => ({
  auth: { currentUser: { getIdToken: async () => 'test-token' } },
}))

// Our own mock server, so this test does not depend on the shared mocks
const server = setupServer(...authHandlers)

beforeAll(() => {
  // absolute URL + fetch adapter: no CORS preflight and no dependence on .env
  client.defaults.baseURL = 'http://localhost:8000/api/v1'
  client.defaults.adapter = 'fetch'
  server.listen({ onUnhandledRequest: 'error' })
})
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

describe('auth api', () => {
  it('syncUser returns the user', async () => {
    expect((await syncUser()).email).toBe(mockUser.email)
  })

  it('sends the Firebase token as a Bearer header', async () => {
    let header
    server.use(
      http.get('*/auth/me', ({ request }) => {
        header = request.headers.get('authorization')
        return HttpResponse.json(mockUser)
      }),
    )
    await getMe()
    expect(header).toBe('Bearer test-token')
  })

  it('updateMe sends the new name', async () => {
    expect((await updateMe('New Name')).name).toBe('New Name')
  })
})