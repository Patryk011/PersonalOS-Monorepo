import { passwordMinLength, passwordTooShortText } from './validateNewPassword.consts'

export const validateNewPassword = (password: string) => {
  const missing = passwordMinLength - password.length
  if (missing <= 0) {
    return undefined
  }
  if (missing === 1) {
    return passwordTooShortText.one
  }
  return passwordTooShortText.other.replace('{count}', String(missing))
}
