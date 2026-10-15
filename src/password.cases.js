// Password test matrix for the Frame register and login forms.
//
// One row per combination. The specs loop over these rows, so adding a row
// here adds a test everywhere the matrix is used.
//
// Rules under test (src/auth/validators.js):
//   1. A password is required.
//   2. At least 8 characters.
//   3. At least one letter and at least one number.
// Passwords are not trimmed, so spaces count as characters.

export const MIN_LENGTH = 8

// Fragment of the message the form must show for each rule that fails.
export const RULE_MESSAGE = {
  required: /password is required/i,
  length: /at least 8 characters/i,
  mix: /at least one letter and one number/i,
}

// [group, label, value, failed rule (null = the password is valid)]
const rows = [
  // ---- Empty
  ['Empty', 'empty password', '', 'required'],

  // ---- Too short (fewer than 8 characters)
  ['Too short', '1 character', 'a', 'length'],
  ['Too short', '3 characters, letters and a number', 'Ab1', 'length'],
  ['Too short', '7 characters, lowercase and a number (boundary)', 'abc1234', 'length'],
  ['Too short', '7 characters with every character type (boundary)', 'Abc123!', 'length'],
  ['Too short', '7 digits', '1234567', 'length'],
  ['Too short', '7 symbols', '!@#$%^&', 'length'],
  ['Too short', '7 spaces', '       ', 'length'],

  // ---- Long enough but missing a letter or a number
  ['Missing character type', '8 digits only', '12345678', 'mix'],
  ['Missing character type', '8 lowercase letters only', 'abcdefgh', 'mix'],
  ['Missing character type', '8 uppercase letters only', 'ABCDEFGH', 'mix'],
  ['Missing character type', '8 mixed-case letters, no number', 'AbCdEfGh', 'mix'],
  ['Missing character type', '8 symbols only', '!@#$%^&*', 'mix'],
  ['Missing character type', 'symbols and digits, no letter', '!@#$1234', 'mix'],
  ['Missing character type', 'symbols and letters, no number', '!@#$abcd', 'mix'],
  ['Missing character type', '8 spaces', '        ', 'mix'],
  ['Missing character type', 'a common word with no number', 'password', 'mix'],
  ['Missing character type', '64 lowercase letters, no number', 'a'.repeat(64), 'mix'],
  ['Missing character type', '64 digits, no letter', '1'.repeat(64), 'mix'],

  // ---- Valid: length boundary
  ['Valid: boundary', 'exactly 8 characters, lowercase and a number', 'abcdefg1', null],
  ['Valid: boundary', 'exactly 8 characters, mostly symbols', '!!!!!!a1', null],

  // ---- Valid: character mixes
  ['Valid: character mix', 'uppercase and a number', 'ABCDEFG1', null],
  ['Valid: character mix', 'mixed case and a number', 'Abcdefg1', null],
  ['Valid: character mix', 'number first, then letters', '1abcdefg', null],
  ['Valid: character mix', 'letters then digits', 'abcd1234', null],
  ['Valid: character mix', 'with one symbol', 'Passw0rd!', null],
  ['Valid: character mix', 'with several symbols', 'P@ssw0rd#2026', null],
  ['Valid: character mix', 'every character type, long', 'Abc12345!@#$%^&*()', null],

  // ---- Valid: spaces and Unicode
  ['Valid: spaces and Unicode', 'passphrase with spaces', 'correct horse battery 9', null],
  ['Valid: spaces and Unicode', 'leading and trailing spaces are kept', '  abcd1234  ', null],
  ['Valid: spaces and Unicode', 'accented letters', 'Pässw0rd1', null],
  ['Valid: spaces and Unicode', 'emoji', 'Passw0rd😀', null],

  // ---- Valid: long
  ['Valid: long', '64 characters', `${'a'.repeat(63)}1`, null],
  ['Valid: long', '128 characters', `Ab1${'x'.repeat(125)}`, null],
]

export const PASSWORD_CASES = rows.map(([group, label, value, rule], index) => ({
  id: `PW-${String(index + 1).padStart(2, '0')}`,
  group,
  label,
  value,
  rule,
  valid: rule === null,
}))

// Confirm-password combinations. `message` is null when the pair is accepted.
const confirmRows = [
  ['matching confirmation', 'Abcdefg1!', 'Abcdefg1!', null],
  ['confirmation differs only by letter case', 'Abcdefg1!', 'abcdefg1!', /do not match/i],
  ['confirmation differs by one character', 'Abcdefg1!', 'Abcdefg2!', /do not match/i],
  ['confirmation is missing the last character', 'Abcdefg1!', 'Abcdefg1', /do not match/i],
  ['confirmation has a trailing space', 'Abcdefg1!', 'Abcdefg1! ', /do not match/i],
  ['empty confirmation', 'Abcdefg1!', '', /confirm your password/i],
]

export const CONFIRM_CASES = confirmRows.map(([label, password, confirm, message], index) => ({
  id: `CF-${String(index + 1).padStart(2, '0')}`,
  label,
  password,
  confirm,
  message,
  valid: message === null,
}))
