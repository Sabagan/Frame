// HashRouter (URLs look like /#/login) is used on purpose: it keeps page
// refreshes and direct links working on GitHub Pages, which has no server-side
// routing. Switch to BrowserRouter only if you host somewhere that rewrites
// every path to index.html.
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import App from './App'
import { AuthProvider } from './auth/AuthContext'
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'

// Week 1: your existing app now lives at /browse. Access control (blocking
// logged-out visitors) is added in week 2.
export default function AppRouter() {
  return (
    <AuthProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/browse/*" element={<App />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </AuthProvider>
  )
}
