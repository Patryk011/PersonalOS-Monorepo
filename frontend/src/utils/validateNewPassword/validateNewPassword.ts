import { passwordMinLength, passwordTooShortText } from './validateNewPassword.consts'

export const validateNewPassword = (password: string) => {
  const missing = passwordMinLength - password.length
  return missing > 0 ? passwordTooShortText(missing) : undefined
}
