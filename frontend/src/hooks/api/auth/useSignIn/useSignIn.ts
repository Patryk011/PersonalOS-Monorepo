import { useMutation, useQueryClient } from '@tanstack/react-query'

import { login } from '@api/auth/auth.api'

export const useSignIn = () => {
  const queryClient = useQueryClient()

  return useMutation({ mutationFn: login, onSuccess: () => queryClient.removeQueries() })
}
