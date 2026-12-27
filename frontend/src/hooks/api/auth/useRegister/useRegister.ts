import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'

import { validateEmail } from '@utils/validateEmail/validateEmail'
import { validateName } from '@utils/validateName/validateName'
import { validateNewPassword } from '@utils/validateNewPassword/validateNewPassword'

import { register } from '@api/auth/auth.api'

export const useRegister = () => {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { mutateAsync: createAccount } = useMutation({
    mutationFn: register,
    onSuccess: () => queryClient.removeQueries(),
  })

  return async (data: FormData) => {
    const name = String(data.get('name')).trim()
    const email = String(data.get('email')).trim()
    const password = String(data.get('password'))
    const errors = {
      email: validateEmail(email),
      name: validateName(name),
      password: validateNewPassword(password),
    }
    if (errors.email || errors.name || errors.password) {
      return errors
    }
    await createAccount({ email, name, password })
    router.replace('/onboarding')
  }
}
