import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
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

export async function registerWithEmail({ email, password }) {
  const credential = await createUserWithEmailAndPassword(
    requireAuth(),
    email.trim(),
    password,
  )
  return credential.user
}

export async function loginWithEmail({ email, password }) {
  const credential = await signInWithEmailAndPassword(
    requireAuth(),
    email.trim(),
    password,
  )
  return credential.user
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
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled yet. Enable it in the Firebase console.'
    default:
      return 'Something went wrong. Please try again.'
  }
}
