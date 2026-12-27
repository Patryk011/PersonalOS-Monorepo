import { passwordMissingText } from './validateRequiredPassword.consts'

export const validateRequiredPassword = (password: string) => (password ? undefined : passwordMissingText)
