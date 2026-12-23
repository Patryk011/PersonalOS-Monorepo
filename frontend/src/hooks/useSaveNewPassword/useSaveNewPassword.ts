import { useRouter } from 'next/navigation'

import { validateNewPassword } from '@utils/validateNewPassword/validateNewPassword'

import { apiRequest } from '@services/api/apiRequest'

import { passwordsDifferText } from './useSaveNewPassword.consts'

export const useSaveNewPassword = (token: string) => {
  const router = useRouter()

  return async (data: FormData) => {
    const password = String(data.get('password'))
    const errors = {
      password: validateNewPassword(password),
      repeated: data.get('repeated') === password ? undefined : passwordsDifferText,
    }
    if (errors.password || errors.repeated) {
      return errors
    }
    await apiRequest('post', '/api/v1/auth/password-reset/confirm', { password, token })
    router.replace('/sign-in')
  }
}
