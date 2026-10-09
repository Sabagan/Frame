import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth, isFirebaseConfigured } from '../firebase'
import {
  loginAsGuest,
  loginWithEmail,
  loginWithGoogle,
  logout,
  registerWithEmail,
} from './authService'

const AuthContext = createContext(null)

const CONFIG_ERROR =
  'Authentication is not configured. Add the VITE_FIREBASE_* values to your .env file and restart the dev server.'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  // True until Firebase tells us whether someone is already signed in. This
  // stops protected pages from flashing the login screen on refresh (FRM-29
  // session persistence).
  const [loading, setLoading] = useState(isFirebaseConfigured)

  useEffect(() => {
    if (!auth) return undefined
    return onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser)
      setLoading(false)
    })
  }, [])

  const value = useMemo(
    () => ({
      user,
      loading,
      isGuest: Boolean(user?.isAnonymous),
      configError: isFirebaseConfigured ? '' : CONFIG_ERROR,
      register: registerWithEmail,
      login: loginWithEmail,
      loginWithGoogle,
      loginAsGuest,
      logout,
    }),
    [user, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>.')
  return context
}
