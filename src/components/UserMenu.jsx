import { useState } from 'react'
import { LogOut, User } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'

// Shows who is signed in and a one-click Log out button.
// `floating` pins it to the corner of the screen so it works without touching
// your existing header. To put it inside your header instead, render
// <UserMenu /> there and remove the floating prop in AppRouter.jsx.
export default function UserMenu({ floating = false }) {
  const { user, isGuest, logout } = useAuth()
  const [busy, setBusy] = useState(false)

  if (!user) return null

  const label = isGuest ? 'Guest' : user.displayName || user.email

  async function handleLogout() {
    setBusy(true)
    try {
      await logout()
    } catch {
      // The auth listener updates the app state; nothing else to do here.
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={`fa-usermenu${floating ? ' fa-usermenu--floating' : ''}`}>
      <span className="fa-usermenu__label" title={label}>
        <User size={16} aria-hidden="true" />
        <span className="fa-usermenu__text">{label}</span>
      </span>
      <button
        type="button"
        className="fa-usermenu__btn"
        onClick={handleLogout}
        disabled={busy}
      >
        <LogOut size={16} aria-hidden="true" />
        Log out
      </button>
    </div>
  )
}
