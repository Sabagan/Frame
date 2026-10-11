import ScrollToTop from './components/ScrollToTop'
import { HashRouter, Navigate, Route, Routes, Outlet } from 'react-router-dom'
import App from './App'
import { AuthProvider } from './auth/AuthContext'
import { ProtectedRoute, PublicOnlyRoute } from './auth/RouteGuards'
import UserMenu from './components/UserMenu'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import FAQPage from './pages/FAQPage'
import Footer from './components/Footer'

function SiteLayout() {
  return (
    <div className="site-layout">
      <div className="site-layout__content">
        <Outlet />
      </div>
      <Footer />
    </div>
  )
}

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
        <ScrollToTop />
        <Routes>
          <Route element={<SiteLayout />}>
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

            <Route path="/faq" element={<FAQPage />} />

            <Route
              path="/browse/*"
              element={
                <ProtectedRoute>
                  <ProtectedApp />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>

          <Route path="/" element={<LandingPage />} />

        </Routes>
      </HashRouter>
    </AuthProvider>
  )
}