import { useMutation, useQueryClient } from '@tanstack/react-query'

import { register } from '@api/auth/auth.api'
import { endDemo } from '@api/demoMode/demoMode'

export const useRegister = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: register,
    onSuccess: () => {
      endDemo()
      queryClient.removeQueries()
    },
  })
}
