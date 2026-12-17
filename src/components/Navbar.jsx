import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import useAuth from '../hooks/useAuth'

const linkClass = ({ isActive }) =>
  isActive ? 'font-semibold text-amber-400' : 'hover:text-amber-400'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { isAuthenticated, role, logout } = useAuth()

  const links = [
    { to: '/', label: 'Home' },
    { to: '/events', label: 'Events' },
  ]
  if (isAuthenticated) {
    links.push({ to: '/my-events', label: 'My events' }, { to: '/profile', label: 'Profile' })
  }
  if (role === 'admin') links.push({ to: '/admin', label: 'Admin' })

  const authLinks = isAuthenticated ? (
    <li>
      <button onClick={logout} className="hover:text-amber-400">Logout</button>
    </li>
  ) : (
    <>
      <li><NavLink to="/login" className={linkClass}>Log in</NavLink></li>
      <li><NavLink to="/register" className={linkClass}>Register</NavLink></li>
    </>
  )

  return (
    <header className="bg-indigo-700 text-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-xl font-bold">Event Hub</Link>
        <button
          className="rounded border border-white px-3 py-1 md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          Menu
        </button>
        <ul className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <li key={l.to}><NavLink to={l.to} end={l.to === '/'} className={linkClass}>{l.label}</NavLink></li>
          ))}
          {authLinks}
        </ul>
      </nav>
      {open && (
        <ul className="space-y-2 px-4 pb-4 md:hidden" onClick={() => setOpen(false)}>
          {links.map((l) => (
            <li key={l.to}><NavLink to={l.to} end={l.to === '/'} className={linkClass}>{l.label}</NavLink></li>
          ))}
          {authLinks}
        </ul>
      )}
    </header>
  )
}