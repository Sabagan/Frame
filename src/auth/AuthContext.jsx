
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

    return onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser)
      setLoading(false)
      setThemePreferenceState('auto')

      // Guest users don't have a saved account theme.
      if (!nextUser || nextUser.isAnonymous || !db) return

      try {
        const themeRef = doc(db, 'users', nextUser.uid)
        const snapshot = await getDoc(themeRef)

        // Don't apply an old user's preference if the account changed.
        if (auth.currentUser?.uid !== nextUser.uid) return

        const savedTheme = snapshot.data()?.themePreference

        if (VALID_THEMES.includes(savedTheme)) {
          setThemePreferenceState(savedTheme)
        }
      } catch (error) {
        console.error('Could not load theme preference:', error)
      }
    })
  }, [])

  async function setThemePreference(theme) {
    if (!VALID_THEMES.includes(theme)) return

    // Apply the change immediately.
    setThemePreferenceState(theme)

    // Only save preferences for signed-in, non-guest accounts.
    if (!user || user.isAnonymous || !db) return

    try {
      await setDoc(
        doc(db, 'users', user.uid),
        { themePreference: theme },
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

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside <AuthProvider>.')
  }

  return context
}
