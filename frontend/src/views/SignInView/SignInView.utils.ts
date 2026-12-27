import { validateEmail } from '@utils/validateEmail/validateEmail'
import { validateRequiredPassword } from '@utils/validateRequiredPassword/validateRequiredPassword'

export const validateSignIn = ({ email, password }: { email: string; password: string }) => {
  const errors = { email: validateEmail(email), password: validateRequiredPassword(password) }
  return errors.email || errors.password ? errors : undefined
}
