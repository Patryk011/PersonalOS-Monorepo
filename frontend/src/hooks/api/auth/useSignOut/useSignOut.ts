import { useMutation } from '@tanstack/react-query'

import { logout } from '@api/auth/auth.api'
import { isSignedOut } from '@api/queryClient/queryClient.utils'

export const useSignOut = () => {
  const { error, mutate: signOut } = useMutation({ mutationFn: logout })

  return { hasFailed: error !== null && !isSignedOut(error), signOut }
}
