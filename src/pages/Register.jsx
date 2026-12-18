import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { updateProfile } from 'firebase/auth'
import { loginWithGoogle, registerWithEmail } from '../api/firebaseAuth'
import { syncUser, updateMe } from '../api/auth'
import useAuth from '../hooks/useAuth'
import { authErrorMessage } from '../utils/authErrors'

const input =
  'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-gray-900 placeholder-gray-400 shadow-sm focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-200'

function GoogleLogo() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z" />
      <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
    </svg>
  )
}

export default function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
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
    <div className="flex min-h-[80vh] items-center justify-center bg-gray-50 px-4 py-10 text-gray-900">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-xl md:grid-cols-2">
        {/* Brand panel (hidden on small screens) */}
        <div className="hidden flex-col justify-between bg-gradient-to-br from-indigo-700 to-indigo-900 p-10 text-white md:flex">
          <div>
            <span className="inline-block rounded-full bg-amber-400 px-3 py-1 text-xs font-bold uppercase tracking-wide text-indigo-950">
              Event Hub
            </span>
            <h2 className="mt-6 text-3xl font-bold leading-tight text-white">
              Join the community.
            </h2>
            <p className="mt-3 text-indigo-100">
              Create a free account to discover events, reserve your spot and host your own.
            </p>
          </div>
          <ul className="space-y-3 text-sm text-indigo-100">
            <li className="flex items-center gap-2">
              <span className="text-amber-400">&#10003;</span> Free to join
            </li>
            <li className="flex items-center gap-2">
              <span className="text-amber-400">&#10003;</span> Reserve seats in one click
            </li>
            <li className="flex items-center gap-2">
              <span className="text-amber-400">&#10003;</span> Sign up with Google or email
            </li>
          </ul>
        </div>

        {/* Form panel */}
        <div className="bg-white p-8 sm:p-10">
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-950">Create account</h1>
          <p className="mt-1 text-sm text-gray-700">It only takes a minute.</p>

          {error && (
            <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="button"
            disabled={busy}
            onClick={onGoogle}
            className="mt-6 flex w-full items-center justify-center gap-3 rounded-lg border border-gray-300 bg-white py-2.5 font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <GoogleLogo />
            Sign up with Google
          </button>

          <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-wide text-gray-500">
            <span className="h-px flex-1 bg-gray-200" />
            or use your email
            <span className="h-px flex-1 bg-gray-200" />
          </div>

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="mb-1 block text-sm font-medium text-gray-700">Name</label>
              <input
                id="name"
                type="text"
                required
                autoComplete="name"
                placeholder="Your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={input}
              />
            </div>
            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-medium text-gray-700">Email</label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={input}
              />
            </div>
            <div>
              <label htmlFor="password" className="mb-1 block text-sm font-medium text-gray-700">Password</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${input} pr-16`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password text' : 'Show password text'}
                  className="absolute inset-y-0 right-0 px-3 text-sm font-semibold text-indigo-700 hover:text-indigo-900"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg bg-indigo-700 py-2.5 font-semibold text-white shadow-sm transition hover:bg-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? 'Please wait...' : 'Register'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-700">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-amber-600 hover:text-amber-700">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}