import { useMutation, useQueryClient } from '@tanstack/react-query'

import { login } from '@api/auth/auth.api'
import { endDemo } from '@api/demoMode/demoMode'

export const useSignIn = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: login,
    onSuccess: () => {
      endDemo()
      queryClient.removeQueries()
    },
  })
}
