// Pure validation helpers. Each returns an error message, or '' when valid.

export const PASSWORD_MIN_LENGTH = 8

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateEmail(value) {
  const email = (value ?? '').trim()
  if (!email) return 'Email is required.'
  if (!EMAIL_PATTERN.test(email)) return 'Enter a valid email address.'
  return ''
}

export function validatePassword(value) {
  const password = value ?? ''
  if (!password) return 'Password is required.'
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Password must include at least one letter and one number.'
  }
  return ''
}

export function validateConfirmPassword(password, confirm) {
  if (!confirm) return 'Please confirm your password.'
  if (password !== confirm) return 'Passwords do not match.'
  return ''
}

// Returns an object like { email: '...', password: '...' } containing only the
// fields that have a problem. An empty object means the form is valid.
function onlyErrors(errors) {
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message))
}

export function validateRegistration({ email, password, confirm }) {
  return onlyErrors({
    email: validateEmail(email),
    password: validatePassword(password),
    confirm: validateConfirmPassword(password, confirm),
  })
}

// On login we only check that something sensible was typed. The password rules
// are not repeated here, so older accounts are never locked out by a rule change.
export function validateLogin({ email, password }) {
  return onlyErrors({
    email: validateEmail(email),
    password: password ? '' : 'Password is required.',
  })
}
