import { useMutation } from '@tanstack/react-query'

import { findPushSubscription } from '@utils/pushSubscription/pushSubscription'

import { logout } from '@api/auth/auth.api'
import { isSignedOut } from '@api/queryClient/queryClient.utils'

const signOutOfDevice = async () => {
  await logout()
  // The push service then refuses the next reminder, and the backend deletes the subscription.
  const subscription = await findPushSubscription().catch(() => null)
  await subscription?.unsubscribe().catch(() => false)
}

export const useSignOut = () => {
  const { error, mutate: signOut } = useMutation({ mutationFn: signOutOfDevice })

  return { hasFailed: error !== null && !isSignedOut(error), signOut }
}
