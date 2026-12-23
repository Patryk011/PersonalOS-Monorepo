import { useRouter } from 'next/navigation'

import { validateEmail } from '@utils/validateEmail/validateEmail'

import { apiRequest } from '@services/api/apiRequest'

import { passwordMissingText } from './useSignIn.consts'

export const useSignIn = () => {
  const router = useRouter()

  return async (data: FormData) => {
    const email = String(data.get('email')).trim()
    const password = String(data.get('password'))
    const errors = { email: validateEmail(email), password: password ? undefined : passwordMissingText }
    if (errors.email || errors.password) {
      return errors
    }
    await apiRequest('post', '/api/v1/auth/login', { email, password })
    router.replace('/dashboard')
  }
}
