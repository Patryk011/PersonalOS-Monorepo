import type { TFormErrors } from './useFormSubmit.types'

export const formErrorText = {
  serverFailed: 'Something went wrong on our side. Try again in a moment.',
  unreachable: 'We could not reach the server. Check your connection and try again.',
}

export const fieldByErrorCode: TFormErrors = {
  CATEGORY_ALREADY_EXISTS: 'name',
  EMAIL_ALREADY_REGISTERED: 'email',
  INVALID_CREDENTIALS: 'password',
  TARGET_DATE_HAS_WORKOUT: 'toDate',
}
