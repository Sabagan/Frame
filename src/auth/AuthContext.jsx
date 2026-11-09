
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { auth, db, isFirebaseConfigured } from './firebase'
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

const VALID_THEMES = ['dark', 'light', 'auto']

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(isFirebaseConfigured)
  const [themePreference, setThemePreferenceState] = useState('auto')

  useEffect(() => {
    if (!auth) return undefined

    let requestId = 0

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      const currentRequest = ++requestId

      setUser(nextUser)
      setLoading(false)
      setThemePreferenceState('auto')

      if (!nextUser || nextUser.isAnonymous || !db) return

      try {
        const themeRef = doc(db, 'users', nextUser.uid)
        const snapshot = await getDoc(themeRef)

        if (
          currentRequest !== requestId ||
          auth.currentUser?.uid !== nextUser.uid
        ) {
          return
        }

        const savedTheme = snapshot.data()?.themePreference

        if (VALID_THEMES.includes(savedTheme)) {
          setThemePreferenceState(savedTheme)
        }
      } catch (error) {
        console.error('Could not load theme preference:', error)
      }
    })

    return () => {
      requestId++
      unsubscribe()
    }
  }, [])

  async function setThemePreference(themeOrUpdater) {
    const nextTheme =
      typeof themeOrUpdater === 'function'
        ? themeOrUpdater(themePreference)
        : themeOrUpdater

    if (!VALID_THEMES.includes(nextTheme)) return

    setThemePreferenceState(nextTheme)

    const currentUser = auth?.currentUser

    if (!currentUser || currentUser.isAnonymous || !db) return

    try {
      await setDoc(
        doc(db, 'users', currentUser.uid),
        { themePreference: nextTheme },
        { merge: true },
      )
    } catch (error) {
      console.error('Could not save theme preference:', error)
    }
  }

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
      themePreference,
      setThemePreference,
    }),
    [user, loading, themePreference],
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>.')
  }

  return context
}
