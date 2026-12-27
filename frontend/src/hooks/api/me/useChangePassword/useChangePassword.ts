import { useMutation } from '@tanstack/react-query'

import { validateNewPassword } from '@utils/validateNewPassword/validateNewPassword'

import { changePassword } from '@api/me/me.api'

import { passwordMissingText } from '@hooks/api/auth/useSignIn/useSignIn.consts'

export const useChangePassword = () => {
  const { mutateAsync: save } = useMutation({ mutationFn: changePassword })

  return async (data: FormData) => {
    const currentPassword = String(data.get('currentPassword'))
    const newPassword = String(data.get('newPassword'))
    const errors = {
      currentPassword: currentPassword ? undefined : passwordMissingText,
      newPassword: validateNewPassword(newPassword),
    }
    if (errors.currentPassword || errors.newPassword) {
      return errors
    }
    await save({ currentPassword, newPassword })
  }
}
