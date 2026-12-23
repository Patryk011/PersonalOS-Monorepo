import { useRouter } from 'next/navigation'

import { validateEmail } from '@utils/validateEmail/validateEmail'
import { validateNewPassword } from '@utils/validateNewPassword/validateNewPassword'

import { apiRequest } from '@services/api/apiRequest'

import { nameMissingText } from './useRegister.consts'

export const useRegister = () => {
  const router = useRouter()

  return async (data: FormData) => {
    const name = String(data.get('name')).trim()
    const email = String(data.get('email')).trim()
    const password = String(data.get('password'))
    const errors = {
      email: validateEmail(email),
      name: name ? undefined : nameMissingText,
      password: validateNewPassword(password),
    }
    if (errors.email || errors.name || errors.password) {
      return errors
    }
    await apiRequest('post', '/api/v1/auth/register', { email, name, password })
    router.replace('/dashboard')
  }
}
