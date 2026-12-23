import { passwordMinLength, validatorText } from './validators.consts'

export const validateEmail = (email: string) => (/^\S+@\S+\.\S+$/.test(email) ? undefined : validatorText.emailInvalid)

export const validateNewPassword = (password: string) => {
  const missing = passwordMinLength - password.length
  return missing > 0 ? validatorText.passwordTooShort(missing) : undefined
}
