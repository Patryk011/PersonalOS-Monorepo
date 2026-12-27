import { validateNewPassword } from '@utils/validateNewPassword/validateNewPassword'
import { validateRequiredPassword } from '@utils/validateRequiredPassword/validateRequiredPassword'

export const validatePasswordChange = (values: { currentPassword: string; newPassword: string }) => {
  const errors = {
    currentPassword: validateRequiredPassword(values.currentPassword),
    newPassword: validateNewPassword(values.newPassword),
  }
  return errors.currentPassword || errors.newPassword ? errors : undefined
}
