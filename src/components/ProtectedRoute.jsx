import { Navigate, useLocation } from 'react-router-dom'
import useAuth from '../hooks/useAuth'

// Usage: <ProtectedRoute roles={['organizer', 'admin']}>...</ProtectedRoute>
export default function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, loading, role } = useAuth()
  const location = useLocation()

  if (loading) {
    return <p className="py-8 text-center text-gray-500">Loading...</p>
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  if (roles && !roles.includes(role)) {
    return <Navigate to="/" replace />
  }
  return children
}