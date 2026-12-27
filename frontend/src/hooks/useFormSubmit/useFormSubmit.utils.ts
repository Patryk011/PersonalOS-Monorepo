import { getApiProblem } from '@api/axiosInstance/axiosInstance'

import { fieldByErrorCode, formErrorText } from './useFormSubmit.consts'
import type { TFormErrors } from './useFormSubmit.types'

export const toFormErrors = (error: unknown): TFormErrors => {
  const problem = getApiProblem(error)
  if (!problem) {
    return { form: formErrorText.unreachable }
  }
  const { code, detail, errors, status = 500 } = problem
  const fieldErrors = errors?.filter((fieldError) => fieldError !== null) ?? []
  if (fieldErrors.length > 0) {
    return Object.fromEntries(fieldErrors.map(({ field, message }) => [field, message]))
  }
  if (status >= 500 || !code || !detail) {
    return { form: formErrorText.serverFailed }
  }
  return { [fieldByErrorCode[code] ?? 'form']: detail }
}
