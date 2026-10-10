import { forwardRef, useId, useState } from 'react'
import { Eye, EyeOff, Loader2 } from 'lucide-react'

function useFieldIds(idProp, error, hint) {
  const autoId = useId()
  const id = idProp ?? autoId
  const errorId = `${id}-error`
  const hintId = `${id}-hint`
  const describedBy =
    [error ? errorId : null, hint && !error ? hintId : null].filter(Boolean).join(' ') ||
    undefined
  return { id, errorId, hintId, describedBy }
}

function FieldMessages({ error, hint, errorId, hintId }) {
  return (
    <>
      {hint && !error && (
        <p id={hintId} className="fa-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="fa-error" role="alert">
          {error}
        </p>
      )}
    </>
  )
}

export const TextField = forwardRef(function TextField(
  { label, error, hint, id: idProp, ...inputProps },
  ref,
) {
  const { id, errorId, hintId, describedBy } = useFieldIds(idProp, error, hint)
  return (
    <div className="fa-field">
      <label className="fa-label" htmlFor={id}>
        {label}
      </label>
      <input
        ref={ref}
        id={id}
        className={`fa-input${error ? ' fa-input--error' : ''}`}
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={describedBy}
        {...inputProps}
      />
      <FieldMessages error={error} hint={hint} errorId={errorId} hintId={hintId} />
    </div>
  )
})

export const PasswordField = forwardRef(function PasswordField(
  { label, error, hint, id: idProp, ...inputProps },
  ref,
) {
  const [visible, setVisible] = useState(false)
  const { id, errorId, hintId, describedBy } = useFieldIds(idProp, error, hint)
  return (
    <div className="fa-field">
      <label className="fa-label" htmlFor={id}>
        {label}
      </label>
      <div className="fa-input-wrap">
        <input
          ref={ref}
          id={id}
          type={visible ? 'text' : 'password'}
          className={`fa-input fa-input--with-toggle${error ? ' fa-input--error' : ''}`}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={describedBy}
          {...inputProps}
        />
        <button
          type="button"
          className="fa-toggle"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
        >
          {visible ? (
            <EyeOff size={18} aria-hidden="true" />
          ) : (
            <Eye size={18} aria-hidden="true" />
          )}
        </button>
      </div>
      <FieldMessages error={error} hint={hint} errorId={errorId} hintId={hintId} />
    </div>
  )
})

export function Button({
  variant = 'primary',
  loading = false,
  disabled = false,
  children,
  ...props
}) {
  return (
    <button
      className={`fa-btn fa-btn--${variant}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <Loader2 className="fa-spin" size={18} aria-hidden="true" />}
      {children}
    </button>
  )
}

export function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"
      />
      <path
        fill="#FBBC05"
        d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.1z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"
      />
    </svg>
  )
}
