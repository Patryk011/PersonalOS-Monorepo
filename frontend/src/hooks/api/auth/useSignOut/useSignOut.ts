import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'

import { logout } from '@api/auth/auth.api'
import { isSignedOut } from '@api/queryClient/queryClient.utils'

export const useSignOut = () => {
  const router = useRouter()
  const { error, mutate } = useMutation({ mutationFn: logout, onSuccess: () => router.replace('/sign-in') })

  return { hasFailed: error !== null && !isSignedOut(error), signOut: () => mutate() }
}
