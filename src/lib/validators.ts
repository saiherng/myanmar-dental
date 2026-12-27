import type { TextFieldSingleValidation, TextareaFieldValidation } from 'payload'

// Submissions from the public contact and lab-order forms land here. Payload's
// Postgres adapter only ever runs parameterized queries (there's no raw SQL
// anywhere in this app), so these exist to keep the data itself sane — not
// to guard against SQL injection, which the query layer already rules out.

const PHONE_PATTERN = /^[0-9+().\-\s]{6,20}$/

function lengthError(value: string, maxLength?: number, minLength?: number) {
  if (typeof maxLength === 'number' && value.length > maxLength) {
    return `Must be ${maxLength} characters or fewer.`
  }
  if (typeof minLength === 'number' && value.length < minLength) {
    return `Must be at least ${minLength} characters.`
  }
  return null
}

// A required text/textarea field that also rejects whitespace-only input
// (Payload's own required check only rejects a fully empty string).
export const requiredText: TextFieldSingleValidation = (value, { maxLength, minLength, required }) => {
  if (!value?.trim()) return required ? 'This field is required.' : true
  return lengthError(value, maxLength, minLength) ?? true
}

export const requiredTextarea: TextareaFieldValidation = (value, { maxLength, minLength, required }) => {
  if (!value?.trim()) return required ? 'This field is required.' : true
  return lengthError(value, maxLength, minLength) ?? true
}

export const phoneText: TextFieldSingleValidation = (value, { maxLength, minLength, required }) => {
  if (!value?.trim()) return required ? 'Enter a phone number.' : true
  return (
    lengthError(value, maxLength, minLength) ??
    (PHONE_PATTERN.test(value.trim())
      ? true
      : 'Enter a phone number using only digits, spaces, and + ( ) - .')
  )
}
