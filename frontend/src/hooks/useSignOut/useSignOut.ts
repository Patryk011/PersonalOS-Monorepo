import { useState } from 'react'

import { useRouter } from 'next/navigation'

import { apiRequest } from '@services/api/apiRequest'
import { isSignedOut } from '@services/api/isSignedOut'

export const useSignOut = () => {
  const router = useRouter()

  const [hasFailed, setHasFailed] = useState(false)

  const signOut = async () => {
    setHasFailed(false)
    try {
      await apiRequest('post', '/api/v1/auth/logout')
    } catch (error) {
      if (!isSignedOut(error)) {
        setHasFailed(true)
        return
      }
    }
    router.replace('/sign-in')
  }

  return { hasFailed, signOut }
}
