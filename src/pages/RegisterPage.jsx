import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { getAuthErrorMessage } from '../auth/authService'
import { PASSWORD_MIN_LENGTH, validateRegistration } from '../auth/validators'
import AuthLayout from '../auth/AuthLayout'
import { Button, GoogleIcon, PasswordField, TextField } from '../auth/FormFields'

// FRM-27 Register an account, FRM-28 Registration form validation.
export default function RegisterPage() {
  const { register, loginWithGoogle, configError } = useAuth()
  const [values, setValues] = useState({ email: '', password: '', confirm: '' })
  const [touched, setTouched] = useState({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(null) // 'email' | 'google' | null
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

  async function run(kind, action) {
    setFormError('')
    setBusy(kind)
    try {
      await action()
    } catch (error) {
      setFormError(getAuthErrorMessage(error))
    } finally {
      setBusy(null)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    setTouched({ email: true, password: true, confirm: true })
    const firstInvalid = ['email', 'password', 'confirm'].find((field) => errors[field])
    if (firstInvalid) {
      fieldRefs[firstInvalid].current?.focus()
      return
    }
    run('email', () => register(values))
  }

  const disabled = busy !== null || Boolean(configError)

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

        <Button type="submit" loading={busy === 'email'} disabled={disabled}>
          Create account
        </Button>
      </form>

      <div className="fa-divider" role="separator">
        <span>or</span>
      </div>

      <Button
        variant="secondary"
        loading={busy === 'google'}
        disabled={disabled}
        onClick={() => run('google', () => loginWithGoogle({ remember: true }))}
      >
        <GoogleIcon />
        Sign up with Google
      </Button>
    </AuthLayout>
  )
}
