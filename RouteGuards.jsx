import { Navigate, useLocation } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { useAuth } from './AuthContext'

function FullPageSpinner() {
  return (
    <div className="fa-page fa-center" role="status" aria-live="polite">
      <Loader2 className="fa-spin" size={28} aria-hidden="true" />
      <span className="fa-sr-only">Loading…</span>
    </div>
  )
}

// Pages that need a signed-in user (including guests). Logged-out visitors are
// sent to /login, and returned to the page they wanted after signing in.
export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <FullPageSpinner />
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  return children
}

// Login and register pages. Someone who is already signed in has no reason to
// see them, so they go straight to the app (or the page they were heading to).
export function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <FullPageSpinner />
  if (user) {
    const destination = location.state?.from?.pathname ?? '/browse'
    return <Navigate to={destination} replace />
  }
  return children
}
