import { validateEmail } from '@utils/validateEmail/validateEmail'
import { validateName } from '@utils/validateName/validateName'

export const validateProfile = ({ email, name }: { email: string; name: string }) => {
  const errors = { email: validateEmail(email), name: validateName(name) }
  return errors.email || errors.name ? errors : undefined
}
