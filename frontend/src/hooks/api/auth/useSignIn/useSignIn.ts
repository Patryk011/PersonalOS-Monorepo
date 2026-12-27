import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'

import { validateEmail } from '@utils/validateEmail/validateEmail'

import { login } from '@api/auth/auth.api'

import { passwordMissingText } from './useSignIn.consts'

export const useSignIn = () => {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { mutateAsync: signIn } = useMutation({ mutationFn: login, onSuccess: () => queryClient.removeQueries() })

  return async (data: FormData) => {
    const email = String(data.get('email')).trim()
    const password = String(data.get('password'))
    const errors = { email: validateEmail(email), password: password ? undefined : passwordMissingText }
    if (errors.email || errors.password) {
      return errors
    }
    await signIn({ email, password })
    router.replace('/dashboard')
  }
}
