import { validateEmail } from '@utils/validateEmail/validateEmail'
import { validateName } from '@utils/validateName/validateName'
import { validateNewPassword } from '@utils/validateNewPassword/validateNewPassword'

export const validateAccount = ({ email, name, password }: { email: string; name: string; password: string }) => {
  const errors = {
    email: validateEmail(email),
    name: validateName(name),
    password: validateNewPassword(password),
  }
  return errors.email || errors.name || errors.password ? errors : undefined
}
