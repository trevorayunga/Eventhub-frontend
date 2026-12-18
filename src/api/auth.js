import client from './client'

export const syncUser = () => client.post('/auth/sync').then((r) => r.data)
export const getMe = () => client.get('/auth/me').then((r) => r.data)
export const updateMe = (name) =>
  client.patch('/users/me', { name }).then((r) => r.data)