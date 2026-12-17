import { createContext, useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../firebase'
import { syncUser } from '../api/auth'
import { logout as firebaseLogout } from '../api/firebaseAuth'

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [firebaseUser, setFirebaseUser] = useState(null)
  const [user, setUser] = useState(null) // our database user (has the role)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser)
      if (fbUser) {
        try {
          setUser(await syncUser())
          setError(null)
        } catch {
          setUser(null)
          setError('Could not load your account. Please try again.')
        }
      } else {
        setUser(null)
      }
      setLoading(false)
    })
    return unsubscribe
  }, [])

  const value = {
    firebaseUser,
    user,
    setUser,
    loading,
    error,
    isAuthenticated: !!user,
    role: user?.role ?? null,
    logout: () => firebaseLogout(),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}