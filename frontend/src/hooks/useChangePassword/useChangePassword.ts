import { validateNewPassword } from '@utils/validateNewPassword/validateNewPassword'

import { apiRequest } from '@services/api/apiRequest'

import { passwordMissingText } from '../useSignIn/useSignIn.consts'

export const useChangePassword = () => async (data: FormData) => {
  const currentPassword = String(data.get('currentPassword'))
  const newPassword = String(data.get('newPassword'))
  const errors = {
    currentPassword: currentPassword ? undefined : passwordMissingText,
    newPassword: validateNewPassword(newPassword),
  }
  if (errors.currentPassword || errors.newPassword) {
    return errors
  }
  await apiRequest('post', '/api/v1/me/password', { currentPassword, newPassword })
}
