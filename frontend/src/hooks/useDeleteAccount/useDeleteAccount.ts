import { useRouter } from 'next/navigation'

import { apiRequest } from '@services/api/apiRequest'

export const useDeleteAccount = () => {
  const router = useRouter()

  return async (data: FormData) => {
    await apiRequest('delete', '/api/v1/me', { confirmation: String(data.get('confirmation')) })
    router.replace('/sign-in')
  }
}
