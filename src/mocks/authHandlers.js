import { http, HttpResponse } from 'msw'

export const mockUser = {
  id: 1,
  firebase_uid: 'mock-uid',
  name: 'Test Organizer',
  email: 'organizer@test.com',
  role: 'organizer',
  created_at: '2026-12-15T09:00:00Z',
}

export const authHandlers = [
  http.post('*/auth/sync', () => HttpResponse.json(mockUser)),
  http.get('*/auth/me', () => HttpResponse.json(mockUser)),
  http.patch('*/users/me', async ({ request }) => {
    const body = await request.json()
    return HttpResponse.json({ ...mockUser, ...body })
  }),
]