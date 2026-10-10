// HashRouter (URLs look like /#/login) is used on purpose: it keeps page
// refreshes and direct links working on GitHub Pages, which has no server-side
// routing. Switch to BrowserRouter only if you host somewhere that rewrites
// every path to index.html.
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import App from './App'
import { AuthProvider } from './auth/AuthContext'
import { ProtectedRoute, PublicOnlyRoute } from './auth/RouteGuards'
import UserMenu from './components/UserMenu'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'

// Your existing app (movie and TV browsing) now lives at /browse and can only
// be opened by a signed-in user or a guest.
function ProtectedApp() {
  return (
    <>
      <UserMenu floating />
      <App />
    </>
  )
}

export default function AppRouter() {
  return (
    <AuthProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <LoginPage />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicOnlyRoute>
                <RegisterPage />
              </PublicOnlyRoute>
            }
          />
          <Route
            path="/browse/*"
            element={
              <ProtectedRoute>
                <ProtectedApp />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </AuthProvider>
  )
}
