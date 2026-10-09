import {
  GoogleAuthProvider,
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  deleteUser,
  setPersistence,
  signInAnonymously,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth'
import { auth } from '../firebase'

// This is the only file that talks to Firebase Auth. If the team ever switches
// to another provider, only this file (and firebase.js) needs to change.

function requireAuth() {
  if (!auth) {
    const error = new Error('Authentication is not configured.')
    error.code = 'app/not-configured'
    throw error
  }
  return auth
}

// "Remember me" keeps the user signed in after the browser is closed (local).
// Without it the session ends when the tab or browser closes (session).
async function applyPersistence(remember) {
  await setPersistence(
    requireAuth(),
    remember ? browserLocalPersistence : browserSessionPersistence,
  )
}

export async function registerWithEmail({ email, password }) {
  await applyPersistence(true)
  const credential = await createUserWithEmailAndPassword(
    requireAuth(),
    email.trim(),
    password,
  )
  return credential.user
}

export async function loginWithEmail({ email, password, remember = true }) {
  await applyPersistence(remember)
  const credential = await signInWithEmailAndPassword(
    requireAuth(),
    email.trim(),
    password,
  )
  return credential.user
}

export async function loginWithGoogle({ remember = true } = {}) {
  await applyPersistence(remember)
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  const credential = await signInWithPopup(requireAuth(), provider)
  return credential.user
}

// Guest sessions use session persistence, so closing the tab ends them, and
// the temporary account is deleted on logout (FRM-30).
export async function loginAsGuest() {
  await applyPersistence(false)
  const credential = await signInAnonymously(requireAuth())
  return credential.user
}

export async function logout() {
  const current = requireAuth().currentUser
  if (current?.isAnonymous) {
    try {
      await deleteUser(current)
    } catch {
      // If deleting fails we still sign the guest out below.
    }
  }
  await signOut(requireAuth())
}

// Turns Firebase error codes into messages a normal user can act on.
// Login failures are deliberately vague so nobody can find out which emails
// have accounts.
export function getAuthErrorMessage(error) {
  switch (error?.code) {
    case 'app/not-configured':
      return 'Authentication is not configured. Add the VITE_FIREBASE_* values to your .env file and restart the dev server.'
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Try logging in instead.'
    case 'auth/invalid-email':
      return 'Enter a valid email address.'
    case 'auth/weak-password':
      return 'That password is too weak. Use at least 8 characters with a letter and a number.'
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-login-credentials':
      return 'Incorrect email or password.'
    case 'auth/user-disabled':
      return 'This account has been disabled.'
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.'
    case 'auth/network-request-failed':
      return 'Network error. Check your connection and try again.'
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google sign-in window. Allow pop-ups for this site and try again.'
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return '' // The user closed the window on purpose, so show nothing.
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled yet. Enable it in the Firebase console.'
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized for sign-in. Add it in the Firebase console under Authentication settings.'
    default:
      return 'Something went wrong. Please try again.'
  }
}
