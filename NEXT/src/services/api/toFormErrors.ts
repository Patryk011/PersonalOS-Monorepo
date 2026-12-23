import { ApiError } from './ApiError'
import { fieldByErrorCode, formErrorText } from './toFormErrors.consts'

export type TFormErrors = Partial<Record<string, string>>

export const toFormErrors = (error: unknown): TFormErrors => {
  if (!(error instanceof ApiError)) {
    return { form: formErrorText.unreachable }
  }
  if (error.fieldErrors.length > 0) {
    return Object.fromEntries(error.fieldErrors.map(({ field, message }) => [field, message]))
  }
  if (error.status >= 500 || error.code === 'UNKNOWN') {
    return { form: formErrorText.serverFailed }
  }
  return { [fieldByErrorCode[error.code] ?? 'form']: error.message }
}
