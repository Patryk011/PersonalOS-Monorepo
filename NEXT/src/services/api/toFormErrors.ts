import { ApiError } from './ApiError'

export type TFormErrors = Partial<Record<string, string>>

const fieldByErrorCode: TFormErrors = {
  EMAIL_ALREADY_REGISTERED: 'email',
  INVALID_CREDENTIALS: 'password',
}

export const toFormErrors = (error: unknown): TFormErrors => {
  if (!(error instanceof ApiError)) {
    return { form: 'We could not reach the server. Check your connection and try again.' }
  }
  if (error.fieldErrors.length > 0) {
    return Object.fromEntries(error.fieldErrors.map(({ field, message }) => [field, message]))
  }
  if (error.status >= 500 || error.code === 'UNKNOWN') {
    return { form: 'Something went wrong on our side. Try again in a moment.' }
  }
  return { [fieldByErrorCode[error.code] ?? 'form']: error.message }
}
