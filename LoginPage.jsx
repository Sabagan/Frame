import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { getAuthErrorMessage } from '../auth/authService'
import { validateLogin } from '../auth/validators'
import AuthLayout from '../auth/AuthLayout'
import { Button, PasswordField, TextField } from '../auth/FormFields'

// FRM-29 Log in (email and password).
export default function LoginPage() {
  const { login, configError } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState({ email: '', password: '' })
  const [touched, setTouched] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const fieldRefs = { email: useRef(null), password: useRef(null) }

  const errors = validateLogin(values)
  const shownError = (field) => (touched[field] ? errors[field] : '')

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    setFormError('')
  }

  function handleBlur(event) {
    const { name } = event.target
    setTouched((current) => ({ ...current, [name]: true }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setTouched({ email: true, password: true })
    const firstInvalid = ['email', 'password'].find((field) => errors[field])
    if (firstInvalid) {
      fieldRefs[firstInvalid].current?.focus()
      return
    }

    setFormError('')
    setBusy(true)
    try {
      await login(values)
      navigate('/browse', { replace: true })
    } catch (error) {
      setFormError(getAuthErrorMessage(error))
      setBusy(false)
    }
  }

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
        <Button type="submit" loading={busy} disabled={Boolean(configError)}>
          Log in
        </Button>
      </form>
    </AuthLayout>
  )
}
