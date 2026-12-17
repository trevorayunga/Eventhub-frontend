import { Navigate, useLocation } from 'react-router-dom'
import useCurrentUser from '../hooks/useCurrentUser'

// Usage: <ProtectedRoute roles={['organizer', 'admin']}>...</ProtectedRoute>
export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useCurrentUser()
  const location = useLocation()

  if (loading) {
    return <p className="py-8 text-center text-gray-500">Loading...</p>
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />
  }
  return children
}