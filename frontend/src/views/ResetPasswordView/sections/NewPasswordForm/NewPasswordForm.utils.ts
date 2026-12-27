import { validateNewPassword } from '@utils/validateNewPassword/validateNewPassword'

import { passwordsDifferText } from './NewPasswordForm.consts'

export const validatePasswords = (password: string, repeated: string) => {
  const errors = {
    password: validateNewPassword(password),
    repeated: repeated === password ? undefined : passwordsDifferText,
  }
  return errors.password || errors.repeated ? errors : undefined
}
