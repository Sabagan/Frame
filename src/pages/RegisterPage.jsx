import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { getAuthErrorMessage } from '../auth/authService'
import { PASSWORD_MIN_LENGTH, validateRegistration } from '../auth/validators'
import AuthLayout from '../auth/AuthLayout'
import { Button, PasswordField, TextField } from '../auth/FormFields'

// FRM-27 Register an account, FRM-28 Registration form validation.
export default function RegisterPage() {
  const { register, configError } = useAuth()
  const navigate = useNavigate()
  const [values, setValues] = useState({ email: '', password: '', confirm: '' })
  const [touched, setTouched] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)
  const fieldRefs = {
    email: useRef(null),
    password: useRef(null),
    confirm: useRef(null),
  }

  const errors = validateRegistration(values)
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
    setTouched({ email: true, password: true, confirm: true })
    const firstInvalid = ['email', 'password', 'confirm'].find((field) => errors[field])
    if (firstInvalid) {
      fieldRefs[firstInvalid].current?.focus()
      return
    }

    setFormError('')
    setBusy(true)
    try {
      await register(values)
      navigate('/browse', { replace: true })
    } catch (error) {
      setFormError(getAuthErrorMessage(error))
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Sign up to start exploring movies and TV shows."
      footer={
        <>
          Already have an account? <Link to="/login">Log in</Link>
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
          {formError}{' '}
          {formError.includes('already exists') && <Link to="/login">Log in</Link>}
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
          autoComplete="new-password"
          hint={`At least ${PASSWORD_MIN_LENGTH} characters, with a letter and a number.`}
          value={values.password}
          onChange={handleChange}
          onBlur={handleBlur}
          error={shownError('password')}
        />
        <PasswordField
          ref={fieldRefs.confirm}
          label="Confirm password"
          name="confirm"
          autoComplete="new-password"
          value={values.confirm}
          onChange={handleChange}
          onBlur={handleBlur}
          error={shownError('confirm')}
        />
        <Button type="submit" loading={busy} disabled={Boolean(configError)}>
          Create account
        </Button>
      </form>
    </AuthLayout>
  )
}
