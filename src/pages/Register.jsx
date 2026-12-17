import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { updateProfile } from 'firebase/auth'
import { loginWithGoogle, registerWithEmail } from '../api/firebaseAuth'
import { syncUser, updateMe } from '../api/auth'
import useAuth from '../hooks/useAuth'
import { authErrorMessage } from '../utils/authErrors'

const input = 'w-full rounded border border-gray-300 bg-white px-3 py-2'

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { setUser } = useAuth()
  const navigate = useNavigate()

  async function onSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const cred = await registerWithEmail(email, password)
      await updateProfile(cred.user, { displayName: name })
      await syncUser()
      setUser(await updateMe(name))
      navigate('/', { replace: true })
    } catch (err) {
      setError(authErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  async function onGoogle() {
    setBusy(true)
    setError('')
    try {
      await loginWithGoogle()
      navigate('/', { replace: true })
    } catch (err) {
      setError(authErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-lg border border-gray-200 bg-white p-6">
      <h1 className="mb-4 text-2xl font-bold">Create account</h1>
      {error && (
        <p role="alert" className="mb-3 rounded bg-red-50 p-2 text-sm text-red-700">
          {error}
        </p>
      )}
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="mb-1 block text-sm font-medium">Name</label>
          <input id="name" type="text" required value={name} onChange={(e) => setName(e.target.value)} className={input} />
        </div>
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium">Email</label>
          <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium">Password</label>
          <input id="password" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
        </div>
        <button type="submit" disabled={busy} className="w-full rounded bg-indigo-700 py-2 font-semibold text-white disabled:opacity-50">
          Register
        </button>
        <button type="button" disabled={busy} onClick={onGoogle} className="w-full rounded border border-gray-300 py-2 font-semibold disabled:opacity-50">
          Sign up with Google
        </button>
      </form>
      <p className="mt-4 text-sm text-gray-600">
        Already registered? <Link to="/login" className="font-semibold text-amber-600">Login</Link>
      </p>
    </div>
  )
}