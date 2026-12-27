import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'

import { deleteMe } from '@api/me/me.api'

export const useDeleteAccount = () => {
  const router = useRouter()

  const { mutateAsync: deleteAccount } = useMutation({ mutationFn: deleteMe })

  return async (data: FormData) => {
    await deleteAccount({ confirmation: String(data.get('confirmation')) })
    router.replace('/sign-in')
  }
}
