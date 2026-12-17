import { useState } from 'react'
import { updateMe } from '../api/auth'
import useAuth from '../hooks/useAuth'

export default function Profile() {
  const { user, setUser, logout } = useAuth()
  const [name, setName] = useState(user?.name || '')
  const [message, setMessage] = useState('')

  async function onSave(e) {
    e.preventDefault()
    try {
      setUser(await updateMe(name))
      setMessage('Saved.')
    } catch {
      setMessage('Could not save. Please try again.')
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-4 rounded-lg border border-gray-200 bg-white p-6">
      <h1 className="text-2xl font-bold">My profile</h1>
      <p className="text-sm text-gray-600">{user?.email}</p>
      <p className="text-sm text-gray-600">Role: {user?.role}</p>
      <form onSubmit={onSave} className="space-y-3">
        <div>
          <label htmlFor="name" className="mb-1 block text-sm font-medium">Name</label>
          <input id="name" type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded border border-gray-300 px-3 py-2" />
        </div>
        <button type="submit" className="rounded bg-indigo-700 px-4 py-2 font-semibold text-white">Save</button>
        {message && <p role="status" className="text-sm text-gray-700">{message}</p>}
      </form>
      <button onClick={logout} className="rounded border border-gray-300 px-4 py-2 font-semibold">Logout</button>
    </div>
  )
}