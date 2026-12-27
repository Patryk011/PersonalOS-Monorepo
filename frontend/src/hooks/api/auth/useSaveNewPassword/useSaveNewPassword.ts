import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'

import { validateNewPassword } from '@utils/validateNewPassword/validateNewPassword'

import { confirmPasswordReset } from '@api/auth/auth.api'

import { passwordsDifferText } from './useSaveNewPassword.consts'

export const useSaveNewPassword = (token: string) => {
  const router = useRouter()
  const { mutateAsync: savePassword } = useMutation({ mutationFn: confirmPasswordReset })

  return async (data: FormData) => {
    const password = String(data.get('password'))
    const errors = {
      password: validateNewPassword(password),
      repeated: data.get('repeated') === password ? undefined : passwordsDifferText,
    }
    if (errors.password || errors.repeated) {
      return errors
    }
    await savePassword({ password, token })
    router.replace('/sign-in')
  }
}
