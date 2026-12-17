import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { loginWithEmail, loginWithGoogle } from '../api/firebaseAuth'
import { authErrorMessage } from '../utils/authErrors'

const input = 'w-full rounded border border-gray-300 bg-white px-3 py-2'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from?.pathname || '/'

  async function run(action) {
    setBusy(true)
    setError('')
    try {
      await action()
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(authErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-lg border border-gray-200 bg-white p-6">
      <h1 className="mb-4 text-2xl font-bold">Login</h1>
      {error && (
        <p role="alert" className="mb-3 rounded bg-red-50 p-2 text-sm text-red-700">
          {error}
        </p>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          run(() => loginWithEmail(email, password))
        }}
        className="space-y-4"
      >
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium">Email</label>
          <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium">Password</label>
          <input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
        </div>
        <button type="submit" disabled={busy} className="w-full rounded bg-indigo-700 py-2 font-semibold text-white disabled:opacity-50">
          Login
        </button>
        <button type="button" disabled={busy} onClick={() => run(loginWithGoogle)} className="w-full rounded border border-gray-300 py-2 font-semibold disabled:opacity-50">
          Continue with Google
        </button>
      </form>
      <p className="mt-4 text-sm text-gray-600">
        No account? <Link to="/register" className="font-semibold text-amber-600">Register</Link>
      </p>
    </div>
  )
}