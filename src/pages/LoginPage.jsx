import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { getAuthErrorMessage } from '../auth/authService'
import { validateLogin } from '../auth/validators'
import AuthLayout from '../auth/AuthLayout'
import { Button, GoogleIcon, PasswordField, TextField } from '../auth/FormFields'

// FRM-29 Log in, FRM-30 Guest login, FRM-31 Google login / Remember me.
export default function LoginPage() {
  const { login, loginWithGoogle, loginAsGuest, configError } = useAuth()
  const [values, setValues] = useState({ email: '', password: '', remember: true })
  const [touched, setTouched] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(null) // 'email' | 'google' | 'guest' | null
  const fieldRefs = { email: useRef(null), password: useRef(null) }

  const errors = validateLogin(values)
  const shownError = (field) => (touched[field] ? errors[field] : '')

  function handleChange(event) {
    const { name, type, value, checked } = event.target
    setValues((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
    setFormError('')
  }

  function handleBlur(event) {
    const { name } = event.target
    setTouched((current) => ({ ...current, [name]: true }))
  }

  async function run(kind, action) {
    setFormError('')
    setBusy(kind)
    try {
      await action()
      // On success the auth listener updates the user and PublicOnlyRoute
      // redirects to the app, so there is nothing to navigate to here.
    } catch (error) {
      setFormError(getAuthErrorMessage(error))
    } finally {
      setBusy(null)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    setTouched({ email: true, password: true })
    const firstInvalid = ['email', 'password'].find((field) => errors[field])
    if (firstInvalid) {
      fieldRefs[firstInvalid].current?.focus()
      return
    }
    run('email', () => login(values))
  }

  const disabled = busy !== null || Boolean(configError)

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to keep discovering movies and shows."
      footer={
        <>
          New to Frame? <Link to="/register">Create an account</Link>
        </>
      }
    >
      {configError && (
        <p className="fa-alert" role="alert">
          {configError}
        </p>
      )}
      {formError && (
        <p className="fa-alert" role="alert">
          {formError}
        </p>
      )}

      <form className="fa-form" onSubmit={handleSubmit} noValidate>
        <TextField
          ref={fieldRefs.email}
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={values.email}
          onChange={handleChange}
          onBlur={handleBlur}
          error={shownError('email')}
        />
        <PasswordField
          ref={fieldRefs.password}
          label="Password"
          name="password"
          autoComplete="current-password"
          value={values.password}
          onChange={handleChange}
          onBlur={handleBlur}
          error={shownError('password')}
        />

        <label className="fa-check">
          <input
            type="checkbox"
            name="remember"
            checked={values.remember}
            onChange={handleChange}
          />
          <span>Remember me on this device</span>
        </label>

        <Button type="submit" loading={busy === 'email'} disabled={disabled}>
          Log in
        </Button>
      </form>

      <div className="fa-divider" role="separator">
        <span>or</span>
      </div>

      <div className="fa-stack">
        <Button
          variant="secondary"
          loading={busy === 'google'}
          disabled={disabled}
          onClick={() => run('google', () => loginWithGoogle({ remember: values.remember }))}
        >
          <GoogleIcon />
          Continue with Google
        </Button>
        <Button
          variant="ghost"
          loading={busy === 'guest'}
          disabled={disabled}
          onClick={() => run('guest', loginAsGuest)}
        >
          Continue as guest
        </Button>
      </div>
      <p className="fa-hint fa-hint--center">
        Guest sessions are temporary and are deleted when you log out or close the browser.
      </p>
    </AuthLayout>
  )
}
